import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { DEFAULT_CHANGES_VIEW } from './shared/changes/changesProtocol';
import { DEFAULT_COMMIT_DIFF_VIEW } from './shared/diff/commitDiffPresentation';

const manifest = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
  extensionKind?: string[];
  extensionDependencies?: string[];
  contributes?: {
    commands?: { command: string }[];
    keybindings?: { command: string; key: string; mac?: string; when?: string }[];
    views?: Record<string, { id: string; icon?: string; contextualTitle?: string }[]>;
    configuration?: { properties?: Record<string, { tags?: string[]; default?: unknown; enum?: string[] }> };
  };
  capabilities?: Record<string, { supported?: boolean | string; description?: string }>;
};

describe('where the extension can run', () => {
  it('runs next to the files and vscode.git, so a remote window uses the Git of the remote machine', () => {
    assert.deepEqual(manifest.extensionKind, ['workspace']);
  });

  it('declines virtual workspaces, which have no files on disk for the Git command line', () => {
    assert.equal(manifest.capabilities?.virtualWorkspaces?.supported, false);
    assert.match(manifest.capabilities?.virtualWorkspaces?.description ?? '', /^%.+%$/);
  });

  it('declines untrusted workspaces, as vscode.git does, since Git runs repository hooks', () => {
    assert.equal(manifest.capabilities?.untrustedWorkspaces?.supported, false);
    assert.match(manifest.capabilities?.untrustedWorkspaces?.description ?? '', /^%.+%$/);
  });
});

describe('guidelines for views and settings', () => {
  it('gives every view an icon and a contextual title, for when the user drags it out of its container', () => {
    const views = Object.values(manifest.contributes?.views ?? {}).flat();
    assert.ok(views.length > 0);
    assert.deepEqual(views.filter((view) => !view.icon || !view.contextualTitle).map((view) => view.id), []);
  });

  it('gives every view its own contextual title, so tabs of moved views are told apart', () => {
    const views = Object.values(manifest.contributes?.views ?? {}).flat();
    const titles = views.map((view) => view.contextualTitle);
    assert.equal(new Set(titles).size, titles.length);
  });

  it('tags the setting that contacts an online service', () => {
    assert.deepEqual(manifest.contributes?.configuration?.properties?.['gitCheckout.graph.gravatar']?.tags, ['usesOnlineServices']);
  });
});

describe('keyboard shortcuts', () => {
  const bindings = manifest.contributes?.keybindings ?? [];
  const declared = new Set((manifest.contributes?.commands ?? []).map((entry) => entry.command));

  it('runs only commands that the extension declares, or the built-in Git extension provides', () => {
    const unknown = bindings.filter((entry) => !declared.has(entry.command) && !entry.command.startsWith('git.'));
    assert.deepEqual([...new Set(unknown.map((entry) => entry.command))], []);
  });

  it('applies only while a Git Checkout window or list has focus, never everywhere', () => {
    const everywhere = bindings.filter((entry) => !/gitCheckout|activeWebviewPanelId == 'gitCheckout\.main'/.test(entry.when ?? ''));
    assert.deepEqual(everywhere.map((entry) => `${entry.key} ${entry.command}`), []);
  });

  it('lets one setting turn every shortcut off, so VS Code keeps its own keys', () => {
    const always = bindings.filter((entry) => !/\) && config\.gitCheckout\.shortcuts\.enabled$/.test(entry.when ?? ''));
    assert.deepEqual(always.map((entry) => `${entry.key} ${entry.command}`), []);
  });

  it('gives every Ctrl shortcut a Command counterpart on macOS', () => {
    const missing = bindings.filter((entry) => /(^|\+)ctrl\+/.test(entry.key) && !entry.mac && !/^ctrl\+(alt\+)?shift\+alt/.test(entry.key));
    assert.deepEqual(missing.map((entry) => `${entry.key} ${entry.command}`), []);
  });

  it('does not give one key two meanings in the same place', () => {
    for (const platform of ['key', 'mac'] as const) {
      const seen = new Map<string, string>();
      const clashes: string[] = [];
      for (const entry of bindings) {
        const key = entry[platform] ?? (platform === 'mac' ? entry.key : entry.key);
        const id = `${key.split('+').sort().join('+')} when ${entry.when}`;
        const other = seen.get(id);
        if (other && other !== entry.command) { clashes.push(`${key}: ${other} and ${entry.command}`); }
        seen.set(id, entry.command);
      }
      assert.deepEqual(clashes, [], platform);
    }
  });

  /** Shortcuts for the actions this window has: [command, Windows and Linux key, macOS key]. */
  const WINDOW_SHORTCUTS: readonly [string, string, string][] = [
    ['gitCheckout.sidebar.showLocalChanges', 'ctrl+1', 'cmd+1'],
    ['gitCheckout.changes.focusCommit', 'ctrl+1', 'cmd+1'],
    ['gitCheckout.sidebar.showAllCommits', 'ctrl+2', 'cmd+2'],
    ['gitCheckout.graph.revealHead', 'ctrl+0', 'cmd+0'],
    ['gitCheckout.quickLaunch', 'ctrl+alt+g q', 'cmd+alt+g q'],
    ['gitCheckout.quickLaunch', 'ctrl+shift+alt+k', 'ctrl+shift+alt+k'],
    ['gitCheckout.searchCommits', 'ctrl+f', 'cmd+f'],
    ['gitCheckout.searchNext', 'f3', 'f3'],
    ['gitCheckout.searchPrevious', 'shift+f3', 'shift+f3'],
    ['gitCheckout.graph.copy', 'ctrl+c', 'cmd+c'],
    ['gitCheckout.graph.remove', 'delete', 'backspace'],
    ['gitCheckout.graph.toggleActiveBranchOnly', 'ctrl+shift+a', 'cmd+shift+a'],
    ['gitCheckout.changes.commit', 'ctrl+enter', 'cmd+enter'],
    ['gitCheckout.changes.commitAndPush', 'ctrl+shift+enter', 'cmd+shift+enter'],
    ['gitCheckout.changes.toggle', 'ctrl+shift+s', 'cmd+s'],
    ['gitCheckout.changes.stageAll', 'ctrl+alt+shift+s', 'cmd+alt+shift+s'],
    ['gitCheckout.changes.discard', 'ctrl+shift+d', 'cmd+shift+d'],
    ['gitCheckout.changes.open', 'ctrl+o', 'cmd+alt+shift+o'],
    ['gitCheckout.changes.externalDiff', 'ctrl+d', 'cmd+d'],
    ['gitCheckout.changes.copyPath', 'ctrl+c', 'cmd+c'],
    ['gitCheckout.refresh', 'ctrl+alt+g r', 'cmd+alt+g r'],
    ['git.init', 'ctrl+alt+g shift+n', 'cmd+alt+g shift+n'],
    ['gitCheckout.clone', 'ctrl+alt+g n', 'cmd+alt+g n'],
    ['git.openRepository', 'ctrl+alt+g o', 'cmd+alt+g o'],
    ['gitCheckout.checkout', 'ctrl+alt+g b', 'cmd+alt+g b'],
    ['gitCheckout.fetch', 'ctrl+alt+g f', 'cmd+alt+g f'],
    ['gitCheckout.quickFetch', 'ctrl+alt+shift+f', 'cmd+alt+shift+f'],
    ['gitCheckout.pull', 'ctrl+alt+g l', 'cmd+alt+g l'],
    ['gitCheckout.quickPull', 'ctrl+alt+shift+l', 'cmd+alt+shift+l'],
    ['gitCheckout.push', 'ctrl+alt+g p', 'cmd+alt+g p'],
    ['gitCheckout.quickPush', 'ctrl+alt+shift+p', 'cmd+alt+shift+p'],
    ['gitCheckout.sidebar.createBranch', 'ctrl+alt+g shift+b', 'cmd+alt+g shift+b'],
    ['gitCheckout.sidebar.createTag', 'ctrl+alt+g t', 'cmd+alt+g t'],
    ['gitCheckout.sidebar.createStash', 'ctrl+alt+g h', 'cmd+alt+g h'],
    ['gitCheckout.quickStash', 'ctrl+alt+shift+h', 'cmd+alt+shift+h'],
    ['gitCheckout.revealRepository', 'ctrl+alt+o', 'cmd+ctrl+o'],
    ['gitCheckout.openRepoTerminal', 'ctrl+alt+t', 'cmd+ctrl+t'],
  ];

  it('keeps the window shortcuts for every action', () => {
    const missing = WINDOW_SHORTCUTS.filter(
      ([command, key, mac]) => !bindings.some((entry) => entry.command === command && entry.key === key && (entry.mac ?? entry.key) === mac),
    );
    assert.deepEqual(missing.map(([command, key]) => `${key} ${command}`), []);
  });

  it('keeps the keys VS Code uses everywhere (Command Palette, Quick Open, Toggle Sidebar, Search, New File, Debug) free', () => {
    const taken = new Set(['ctrl+p', 'cmd+p', 'ctrl+shift+p', 'cmd+shift+p', 'ctrl+b', 'cmd+b', 'ctrl+shift+f', 'cmd+shift+f', 'ctrl+n', 'cmd+n', 'f5']);
    const clashes = bindings.flatMap((entry) => [entry.key, entry.mac ?? '']).filter((key) => taken.has(key));
    assert.deepEqual(clashes, []);
  });

  it('scopes the shortcuts that need a row or a field to the list or view that has it', () => {
    const list = ['gitCheckout.changes.discard', 'gitCheckout.changes.open', 'gitCheckout.changes.externalDiff', 'gitCheckout.changes.copyPath'];
    const unscoped = bindings.filter((entry) => list.includes(entry.command) && !/focusedView == gitCheckout\.changes/.test(entry.when ?? ''));
    assert.deepEqual(unscoped.map((entry) => `${entry.key} ${entry.command}`), []);
  });
});

describe('view options kept as settings', () => {
  const properties = manifest.contributes?.configuration?.properties ?? {};
  const defaultOf = (key: string): unknown => properties[key]?.default;

  it('declares a setting for every option a toolbar button flips, with the default the code starts from', () => {
    assert.deepEqual(
      {
        'gitCheckout.changes.viewMode': defaultOf('gitCheckout.changes.viewMode'),
        'gitCheckout.changes.hideUntracked': defaultOf('gitCheckout.changes.hideUntracked'),
        'gitCheckout.changes.showIgnored': defaultOf('gitCheckout.changes.showIgnored'),
        'gitCheckout.commitFiles.viewMode': defaultOf('gitCheckout.commitFiles.viewMode'),
        'gitCheckout.diff.sideBySide': defaultOf('gitCheckout.diff.sideBySide'),
        'gitCheckout.diff.ignoreWhitespace': defaultOf('gitCheckout.diff.ignoreWhitespace'),
        'gitCheckout.diff.wrapLines': defaultOf('gitCheckout.diff.wrapLines'),
        'gitCheckout.diff.showInvisibles': defaultOf('gitCheckout.diff.showInvisibles'),
        'gitCheckout.diff.fullFile': defaultOf('gitCheckout.diff.fullFile'),
        'gitCheckout.diff.contextLines': defaultOf('gitCheckout.diff.contextLines'),
        'gitCheckout.pullRequests.showClosed': defaultOf('gitCheckout.pullRequests.showClosed'),
      },
      {
        'gitCheckout.changes.viewMode': DEFAULT_CHANGES_VIEW.mode,
        'gitCheckout.changes.hideUntracked': DEFAULT_CHANGES_VIEW.hideUntracked,
        'gitCheckout.changes.showIgnored': DEFAULT_CHANGES_VIEW.showIgnored,
        'gitCheckout.commitFiles.viewMode': 'flat',
        'gitCheckout.diff.sideBySide': DEFAULT_COMMIT_DIFF_VIEW.sideBySide,
        'gitCheckout.diff.ignoreWhitespace': DEFAULT_COMMIT_DIFF_VIEW.ignoreWhitespace,
        'gitCheckout.diff.wrapLines': DEFAULT_COMMIT_DIFF_VIEW.wrapLines,
        'gitCheckout.diff.showInvisibles': DEFAULT_COMMIT_DIFF_VIEW.showInvisibles,
        'gitCheckout.diff.fullFile': DEFAULT_COMMIT_DIFF_VIEW.fullFile,
        'gitCheckout.diff.contextLines': DEFAULT_COMMIT_DIFF_VIEW.contextLines,
        'gitCheckout.pullRequests.showClosed': false,
      },
    );
  });

  it('lists exactly the modes the views know', () => {
    assert.deepEqual(properties['gitCheckout.changes.viewMode']?.enum, ['list', 'tree']);
    assert.deepEqual(properties['gitCheckout.commitFiles.viewMode']?.enum, ['flat', 'tree']);
  });
});
