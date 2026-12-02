import { realpathSync } from 'node:fs';
import * as l10n from '@vscode/l10n';
import * as vscode from 'vscode';
import type { GitCliRegistry } from '../../core/gitCliRegistry';
import { loadGitHubRemote } from '../../core/githubRepository';
import { createLogger } from '../../log';
import type { GitHubRepository } from '../../shared/history/githubReferences';
import type { PullRequestDto, PullRequestLists } from '../../shared/pullRequests/pullRequests';
import { pullRequestChains, type PullRequestChain } from '../../shared/pullRequests/pullRequestStacks';
import type { Activity } from '../../core/whenActive';
import { fetchRestTransport, type RestTransport } from './githubRestClient';
import { fetchClosedPullRequests, fetchPullRequestLists, PullRequestError } from './pullRequestClient';

const log = createLogger('pull-requests');

/** What the sidebar shows for a repository's pull requests. */
export type PullRequestState =
  /** Turned off in the settings, or the repository is not on GitHub: nothing is shown. */
  | { kind: 'hidden' }
  | { kind: 'loading' }
  /** A GitHub repository whose list has not been read, because nobody looks at the Pull Requests view yet. */
  | { kind: 'idle' }
  | { kind: 'signedOut' }
  | { kind: 'needsAccess' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; repo: GitHubRepository; remote: string; lists: PullRequestLists;
      /** The closed and merged pull requests, once they were asked for: `loading` while GitHub is read. */
      closed?: PullRequestDto[] | 'loading';
    };

/** Public repositories need no more than the sign-in the pictures use; private ones need `repo`. */
const BASIC_SCOPES = ['read:user'];
const PRIVATE_SCOPES = ['repo'];
const AUTH_PROVIDER = 'github';

/** The same repository can be reached by more than one path, such as through a symlink; they share one entry. */
function sameRepository(a: GitHubRepository, b: GitHubRepository): boolean {
  return a.host === b.host && a.owner === b.owner && a.repo === b.repo;
}

function keyOf(repoRoot: string): string {
  try {
    return realpathSync(repoRoot);
  } catch {
    // A folder that is gone has only the path it was given.
    return repoRoot;
  }
}

/** The pull requests of each repository, read from GitHub with VS Code's own GitHub sign-in and kept until refreshed. */
export class PullRequestStore implements vscode.Disposable {
  private readonly states = new Map<string, PullRequestState>();
  private readonly loading = new Set<string>();
  /** Repositories asked to read again while a reading was under way; they read once more when it ends. */
  private readonly again = new Set<string>();
  /** The path each known repository was asked for by, to read it again on refresh. */
  private readonly roots = new Map<string, string>();
  /** Repositories whose state a test set; a reading that was already under way must not replace it. */
  private readonly seeded = new Set<string>();
  /** Repositories whose list was left alone while the view was out of sight, and has to be read when it is shown. */
  private readonly stale = new Set<string>();
  /** Repositories whose closed and merged pull requests were asked for; they are read again with every refresh. */
  private readonly closedWanted = new Set<string>();
  /** The Show Closed button is writing `gitCheckout.pullRequests.showClosed`, which needs no second read. */
  private savingShowClosed = false;
  private activity: Activity | undefined;
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChange = this.changed.event;
  private readonly disposables: vscode.Disposable[] = [this.changed];

  constructor(private readonly cliRegistry: GitCliRegistry) {
    this.disposables.push(
      vscode.authentication.onDidChangeSessions((event) => {
        if (event.provider.id === AUTH_PROVIDER) {
          this.refresh();
        }
      }),
      vscode.workspace.onDidChangeConfiguration((event) => {
        // Turning on closed pull requests from the button already reads them; any other change is read again.
        if (event.affectsConfiguration('gitCheckout.pullRequests') && !this.savingShowClosed) {
          this.refresh();
        }
      }),
    );
  }

  dispose(): void {
    for (const disposable of this.disposables) {
      disposable.dispose();
    }
  }

  /** GitHub is asked for the lists only while the Pull Requests view is on screen; what was skipped is read when it is shown. */
  watch(activity: Activity): void {
    this.activity = activity;
    this.disposables.push(activity.onDidBecomeActive(() => this.readWhatWasSkipped()));
  }

  private readWhatWasSkipped(): void {
    for (const [key, root] of this.roots) {
      if (this.states.get(key)?.kind === 'idle' || this.stale.delete(key)) {
        void this.load(root);
      }
    }
  }

  static enabled(): boolean {
    return vscode.workspace.getConfiguration('gitCheckout.pullRequests').get<boolean>('enabled', true);
  }

  /** What to show now. The first ask for a repository starts reading, and the change event comes when there is something to show. */
  peek(repoRoot: string): PullRequestState {
    if (!PullRequestStore.enabled()) {
      return { kind: 'hidden' };
    }
    const known = this.states.get(keyOf(repoRoot));
    this.roots.set(keyOf(repoRoot), repoRoot);
    if (known) {
      return known;
    }
    // Whether the repository is on GitHub is not known yet; nothing shows until it is, so other repositories never flash a section.
    void this.load(repoRoot);
    return { kind: 'hidden' };
  }

  /** Sets what a repository shows, as if GitHub had answered (e2e only: the tests have no GitHub to ask). */
  seed(repoRoot: string, state: PullRequestState): void {
    this.seeded.add(keyOf(repoRoot));
    this.set(repoRoot, state);
  }

  /** Reads every repository again in the background; what is shown stays until the new reading replaces it. */
  refresh(): void {
    this.seeded.clear();
    for (const root of this.roots.values()) {
      void this.load(root);
    }
    this.changed.fire();
  }

  /** The pull request with this number in the repository's last reading, if the list has it. */
  find(repoRoot: string, number: number): { pull: PullRequestDto; repo: GitHubRepository; remote: string } | undefined {
    const state = this.states.get(keyOf(repoRoot));
    if (state?.kind !== 'ready') {
      return undefined;
    }
    const closed = Array.isArray(state.closed) ? state.closed : [];
    const pull = [...state.lists.allOpen, ...state.lists.createdByMe, ...state.lists.reviewRequested, ...closed].find((entry) => entry.number === number);
    return pull && { pull, repo: state.repo, remote: state.remote };
  }

  /** The stacks among the open pull requests of the repository's last reading. */
  stacks(repoRoot: string): { chains: PullRequestChain[]; repo: GitHubRepository; remote: string } | undefined {
    const state = this.states.get(keyOf(repoRoot));
    return state?.kind === 'ready' ? { chains: pullRequestChains(state.lists.allOpen, state.repo), repo: state.repo, remote: state.remote } : undefined;
  }

  /** Reads the closed and merged pull requests, which are only asked for on demand, and keeps them up to date from then on. */
  async showClosed(repoRoot: string): Promise<void> {
    const key = keyOf(repoRoot);
    this.closedWanted.add(key);
    // Kept in settings, so the closed pull requests are still listed after a reload.
    const config = vscode.workspace.getConfiguration('gitCheckout.pullRequests');
    if (config.get<boolean>('showClosed', false) !== true) {
      this.savingShowClosed = true;
      try {
        await config.update('showClosed', true, vscode.ConfigurationTarget.Global);
      } finally {
        this.savingShowClosed = false;
      }
    }
    const state = this.states.get(key);
    if (state?.kind !== 'ready') {
      return;
    }
    this.set(repoRoot, { ...state, closed: 'loading' });
    const closed = await this.readClosed(state.repo);
    const now = this.states.get(key);
    if (now?.kind === 'ready') {
      this.set(repoRoot, { ...now, closed: closed ?? [] });
    }
  }

  /** The closed and merged pull requests, or undefined when they could not be read (which is logged and told in a message). */
  private async readClosed(repo: GitHubRepository): Promise<PullRequestDto[] | undefined> {
    try {
      const session = await this.session();
      return session ? await fetchClosedPullRequests(repo, session.accessToken) : undefined;
    } catch (error) {
      log.warn('could not read the closed pull requests', error);
      void vscode.window.showWarningMessage(l10n.t('Could not load closed pull requests: {0}', error instanceof Error ? error.message : String(error)));
      return undefined;
    }
  }

  /** Asks for GitHub's sign-in, in VS Code's own prompt, and reads again once it is done. */
  async signIn(privateRepositories = false): Promise<void> {
    await vscode.authentication.getSession(AUTH_PROVIDER, privateRepositories ? PRIVATE_SCOPES : BASIC_SCOPES, { createIfNone: true });
    this.refresh();
  }

  /** What a test answers with instead of GitHub, when it has set it. */
  private seededAccess: { token: string; transport: RestTransport } | undefined;

  /** Makes the next requests that change a repository go to `access` instead of GitHub (e2e only); `undefined` undoes it. */
  seedWriteAccess(access: { token: string; transport: RestTransport } | undefined): void {
    this.seededAccess = access;
  }

  /** A sign-in that may change the repository, such as to open pull requests; asks for it in VS Code's own prompt when there is none. */
  async writeAccess(): Promise<{ token: string; transport: RestTransport } | undefined> {
    if (this.seededAccess) {
      return this.seededAccess;
    }
    try {
      const session = await vscode.authentication.getSession(AUTH_PROVIDER, PRIVATE_SCOPES, { createIfNone: true });
      return { token: session.accessToken, transport: fetchRestTransport };
    } catch (error) {
      // The person closed the sign-in prompt.
      log.info('the sign-in for pull requests was not completed', error);
      return undefined;
    }
  }

  private async session(): Promise<vscode.AuthenticationSession | undefined> {
    // The wider sign-in covers the narrower use, so it is used when there is one.
    return (
      (await vscode.authentication.getSession(AUTH_PROVIDER, PRIVATE_SCOPES, { silent: true })) ??
      (await vscode.authentication.getSession(AUTH_PROVIDER, BASIC_SCOPES, { silent: true }))
    );
  }

  private set(repoRoot: string, state: PullRequestState): void {
    this.states.set(keyOf(repoRoot), state);
    this.changed.fire();
  }

  /** A reading's result, unless the state was set by a test meanwhile. */
  private finish(repoRoot: string, state: PullRequestState): void {
    if (!this.seeded.has(keyOf(repoRoot))) {
      this.set(repoRoot, state);
    }
  }

  private async load(repoRoot: string): Promise<void> {
    const key = keyOf(repoRoot);
    if (this.loading.has(key)) {
      this.again.add(key);
      return;
    }
    this.loading.add(key);
    const previous = this.states.get(key);
    try {
      const github = await loadGitHubRemote(this.cliRegistry.getOrCreate(repoRoot));
      if (!github) {
        this.finish(repoRoot, { kind: 'hidden' });
        return;
      }
      // The list on show stays while it is read again, unless the remote now points at another repository.
      const shown = previous?.kind === 'ready' && sameRepository(previous.repo, github.repo) ? previous : undefined;
      if (this.activity && !this.activity.active) {
        // Nobody looks at the list: GitHub is not asked until its view is shown.
        if (shown?.kind === 'ready') {
          this.stale.add(key);
        } else {
          this.finish(repoRoot, { kind: 'idle' });
        }
        return;
      }
      if (shown?.kind !== 'ready') {
        this.finish(repoRoot, { kind: 'loading' });
      }
      const session = await this.session();
      if (!session) {
        this.finish(repoRoot, { kind: 'signedOut' });
        return;
      }
      try {
        const lists = await fetchPullRequestLists(github.repo, session.accessToken);
        const closed = this.closedWanted.has(key) || vscode.workspace.getConfiguration('gitCheckout.pullRequests').get<boolean>('showClosed', false) ? await this.readClosed(github.repo) : undefined;
        // A reading that fails leaves the closed list that was shown.
        const kept = closed ?? (shown?.kind === 'ready' ? shown.closed : undefined);
        this.finish(repoRoot, { kind: 'ready', repo: github.repo, remote: github.remote, lists, ...(kept ? { closed: kept } : {}) });
      } catch (error) {
        const failure = error instanceof PullRequestError ? error.failure : 'other';
        log.warn('could not read the pull requests', error);
        if (shown?.kind === 'ready' && failure !== 'unauthorized' && failure !== 'needsAccess') {
          // A refresh that fails for a passing reason leaves the list as it was.
          return;
        }
        this.finish(
          repoRoot,
          failure === 'unauthorized' ? { kind: 'signedOut' } : failure === 'needsAccess' ? { kind: 'needsAccess' } : { kind: 'error', message: error instanceof Error ? error.message : String(error) },
        );
      }
    } catch (error) {
      log.warn('could not find the GitHub remote', error);
      this.finish(repoRoot, { kind: 'hidden' });
    } finally {
      this.loading.delete(key);
      if (this.again.delete(key)) {
        void this.load(repoRoot);
      }
    }
  }
}
