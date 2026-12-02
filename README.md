# Git Checkout

**A graphical Git client that lives in VS Code's sidebar.** See your history as a commit graph, stage the exact lines you mean, find out who changed what, and run branches, pull requests, stashes, worktrees, rebases and merges without leaving the editor. It looks and feels like VS Code, because it is made of VS Code's own views, menus and keys.

[Install from the Marketplace](https://marketplace.visualstudio.com/items?itemName=rkonit.gitcheckout) · [Report an issue](https://github.com/save-workspace-as/git-checkout/issues) · MIT license

![The commit graph in the main area, with the commit's changed files in the sidebar](docs/screenshots/01-commit-graph.png)

## Get started in a minute

1. Install **Git Checkout** and open a folder that is a Git repository.
2. Click the **Git Checkout** icon in the Activity Bar. Your repositories, your changes and your branches are all in its sidebar.
3. Click a repository to open its commit graph in the main area, then click any commit to see the files it changed.
4. Press **Ctrl+Alt+Shift+K** (**Cmd+Alt+Shift+K** on macOS) while a Git Checkout view has focus to run any action from one list.

To clone, press **Ctrl+N** (**Cmd+Shift+N**), choose **Clone Repository…** in the empty sidebar, or run **Clone…** from Quick Launch.

## See it in action

### Browse the history

![Clicking a commit in the graph lists its changed files in the sidebar, and a file opens its diff in a tab](docs/usage/graph.gif)

- Scroll the commit graph, then click a commit: the **Commit** section lists the files it changed.
- Click a file to open its diff in a tab beside the graph.

### Search with filters

![Searching the graph with author, date and path filters, then stepping through the matches](docs/usage/search.gif)

- Combine words with filters such as `author:`, `since:` and `path:`; the matching commits are highlighted and the field counts them.
- **Enter** jumps to the next match.

### Follow the active branch

![Filtering the graph to the checked-out branch and showing all branches again](docs/usage/active-branch.gif)

- **Ctrl+Shift+A** (**Cmd+Shift+A**) keeps only the commits of the checked-out branch, with their branch and tag labels. A banner says so, and **Show All Branches** brings the rest back.

### Branches, tags, stashes and worktrees

![Expanding branches, hovering a stash, and listing the tags in the sidebar](docs/usage/sidebar.gif)

- The **Repository** section of the sidebar lists branches, remotes, tags, stashes, worktrees and submodules. Hover a stash for its details, and use the filter button to narrow the branches.

### Act on any commit

![Right-clicking a commit to see checkout, cherry-pick, rebase, fixup, split and compare actions](docs/usage/context-menu.gif)

- Right-click a commit for branch and tag, merge and rebase, cherry-pick, revert, reset, edit message, interactive rebase, fixup, squash, split, compare, patches and archives.

### Browse files as they were

![Opening folders in the File Tree of a selected commit](docs/usage/file-tree.gif)

- Select a commit and the **File Tree** shows the repository as it was then. Open a file to see it at that commit.

### Know who changed each line

![Inline blame at the end of the current line, and in the status bar](docs/usage/blame.gif)

- Put the cursor on a line to see who last changed it, at the end of the line and in the status bar. Hover for the commit and its quick actions.

### Stage and commit

![Opening the diffs of changed files, staging them one by one, and committing with a message](docs/usage/changes.gif)

- Click a change to open its diff, press **Ctrl+Shift+S** (**Cmd+S**) to stage it, then write a message and press **Ctrl+Enter** (**Cmd+Enter**) to commit.

### Run any action from one list

![Quick Launch filtered by "stash" and moved through with the arrow keys](docs/usage/quick-launch.gif)

- **Ctrl+Alt+Shift+K** (**Cmd+Alt+Shift+K**) opens Quick Launch. Type to filter every repository action, then **Enter** to run one.

## A sidebar for the whole repository

Everything sits in one container, top to bottom, and each part folds away. Anything that needs width, such as a diff, opens as a tab in the main area, like a file does.

| Section | What it holds |
| --- | --- |
| **Repositories** | Every repository of the workspace, with its branch and how far it is from its upstream. Pick one and all the sections below follow it. Right-click for fetch, pull, push, stash, undo, patches, settings and more. |
| **Commit Message** | The box you commit from, with Amend, Commit, Commit and push, a button that writes a message with AI, and one that has AI review the staged changes before you commit. |
| **Changes** | What is staged and what is not, as two groups. Click a file to open its diff. |
| **Commit** | The files the commit selected in the graph changed. |
| **File Tree** | The repository as it was at that commit, with a preview of any file. |
| **Repository** | Branches, remotes, tags, stashes, worktrees and submodules, each with its own right-click menu. A search filters all of them. |
| **Pull Requests** | The open pull requests of a GitHub repository, when there is one. |

## See your whole history

![The graph filtered to one folder, with the matching commits](docs/screenshots/02-graph-search.png)

- **A graph you can read:** branches, tags, stashes and remote branches, with authors' pictures. Hide any of them, follow only the active branch, jump to HEAD, or show the reflog.
- **Search that understands Git:** words, or filters such as `author:ada`, `path:src/app.ts`, `since:2024-01-01`, `until:2024-06-30`, `content:text` (commits that add or remove that text) and `regex:pattern`.
- **Background fetch:** every open repository is fetched on a timer, so the graph shows what others pushed. It waits while a merge or rebase is under way, and it never asks for a password.
- **History tools:** file, folder and hunk history, cherry-pick, revert, reset, patches, archives of any commit, and bisect.

## Stage exactly what you mean

![A diff with two lines selected and the Stage and Discard buttons](docs/screenshots/13-stage-lines.png)

- **Files, hunks or single lines:** stage, unstage or discard a whole file, one hunk, or only the lines you select in the diff. Drag over them, or click line numbers, then press **S** to stage or **U** to unstage the selection. Selected lines can be stashed too, and part of a new file can be staged.
- **Fixup and squash:** stage some changes, right-click an earlier commit on the checked-out branch and choose **Fixup into This Commit…** to fold them into it, keeping its message, author and date. **Squash into Parent…** melts a commit into the one before it under a message you edit. Both replay the later commits, and warn when a remote branch already has the commit.
- **Split a commit:** right-click a commit on the checked-out branch and choose **Split Commit…**. The rebase stops at it with its changes unstaged, so you can stage parts (whole files, hunks or single lines), commit them one by one, and continue the rebase.
- **Branch from a stash:** right-click a stash in the graph and choose **Create Branch from Stash…** to start a branch at the commit the stash was made on, with the stash applied and dropped.
- **Compare a commit with something else:** right-click a commit and choose **Compare with HEAD**, **Compare with Merge Base**, **Compare with Upstream** (for a branch with an upstream), or **Compare with…** to pick a branch or tag. The changed files open in the Commit tab, as if the two commits were selected together.
- **Fast on large repositories:** in a repository with over 100 MB of objects and no commit-graph file with changed paths, Git Checkout writes one in the background, once per session. It is the file `git gc` writes, and it makes the graph, file history and blame several times faster. Turn it off with `gitCheckout.git.writeCommitGraph`.
- **Hide branches from the graph:** right-click a commit and choose **Branch**, then **Hide Branch**, to leave a branch, and the commits only it reaches, out of the graph. **Show Hidden Branches…** in the panel's menu brings them back. When a commit has several branches, you pick which one.
- **Explain a commit:** right-click a commit in the graph and choose **Explain Commit with AI**. A language model that VS Code provides, such as GitHub Copilot's, reads the message and the changes (a merge against its first parent) and opens a short Markdown explanation beside the graph.
- **AI features, on your terms:** commit messages, conflict resolution, pull request descriptions, commit explanations and staged-change reviews all use a language model that VS Code provides, and nothing is sent until you press one of their buttons. Turn them all off, and hide their buttons, with `gitCheckout.ai.enabled`. With `gitCheckout.ai.reviewConflictResolutions` on, each conflict resolution opens as a diff against the conflicted file and waits for you to accept it before it is written and staged.
- **Commit, amend, commit and push:** one box for the message, with a hint when the subject runs long.
- **Edit any commit's message:** right-click a commit and choose **Edit Commit Message…**. The commits after it are replayed with the same changes, authors and dates, and local changes are kept. It warns when a remote branch already has the commit.
- **Diffs that open like files:** each change opens in a tab, with options for whitespace, wrapping, context, full file and side by side in the tab's title bar.

## Know who changed every line

![Blame at the end of the cursor line, with its hover card: the author picture, the message and actions](docs/screenshots/14-line-blame.png)

- **Inline and status bar blame:** who last changed the line you are on, in faint text at its end and in the status bar. Hover it for the commit message with its issues and pull requests linked, the author's picture, and quick actions: show the commit in the graph, copy its hash, open the change, see the line's history, or open it on GitHub.
- **File blame and CodeLens:** toggle a column that shows who changed each run of lines, tinted from warm for recent to cool for old. Optional CodeLens above a file, class or function says who changed it last.

![File blame in the gutter, and the CodeLens above the file](docs/screenshots/15-file-blame.png)

- **Step back in time:** blame a line as it was before the change that last touched it. Commits listed in `.git-blame-ignore-revs`, such as a mass reformat, are skipped, as on GitHub.
- **Issue trackers:** `gitCheckout.autolinks` links `JIRA-123` style references in messages. The names match GitLens's, so those entries can be copied.
- **A whole file's story:** open the Blame view of a file from the File Tree, or its history (renames followed), from the right-click menu.

![The history of a file, with the diff of each commit](docs/screenshots/08-file-history.png)

## Pull requests, without leaving the editor

- **A section in the sidebar:** for a repository on GitHub, **Pull Requests** groups your pull requests, and the ones you are asked to review, by what each needs next: *Ready to merge*, *Blocked* (conflicts or failed checks), *Requires follow-up* (changes requested), *Needs your review*, *Waiting for review* and *Draft*. *All open* lists every open pull request, with a badge for how their checks stand. Pull requests that build on one another (each one's target is the branch of the one below) show as a stack: the bottom pull request stays where it is listed, and the ones on top of it are its children, each with its place in the stack (*2 of 3*) and not listed on their own; it finds them from their branches, so a stack shows whether or not GitHub grouped it. Right-click the bottom pull request and choose **Check Out Stack Layer…** to pick a layer to check out. **Go Up the Stack**, **Go Down the Stack**, **Go to Top of Stack** and **Go to Bottom of Stack** (in Quick Launch, `Ctrl+Alt+G, Q` in the Git Checkout tab) move from the checked-out branch to a neighboring layer; a layer you have no branch for is fetched as `pr/<number>`. **Push Stack…** (right-click the bottom pull request) pushes the stack's local branches in one atomic push, with a lease so that branches rebased since they were pushed are replaced unless someone else pushed to them. **Rebase Stack…** moves each branch onto the one below it, the first onto the base branch (after an optional fetch): layers that are on their parent already stay, a layer whose parent was amended does not bring the parent's old commits along, and a bottom layer built on a parent that was squash-merged moves only its own commits while the parent's branch is still here. A conflict stops the rebase like any other; once it is resolved and continued, run **Rebase Stack…** again to carry on with the layers above. **Sync Stack…** does the routine round in one go: fetch, rebase, push the branches, and make the stack on GitHub match the chain of pull requests (a new stack, or the missing pull requests added on top of the stack that has the first ones; a stack that disagrees is left alone and you are told). **Merge Stack…** merges the stack through the pull request you pick (that one and every one below it, all or none) with the method you choose, through GitHub's merge for stacks: the form waits while it runs in the background, says if the stack was put in the merge queue, and stays open with GitHub's reason if it could not merge. A draft in the set is refused before GitHub is asked. **Unstack…** ends the stack on GitHub and nothing else: the pull requests and the branches stay.
- **Check one out:** right-click a pull request to check it out (as the branch `pr/<number>`, through the same checkout as any branch), check it out in a worktree, review what it changes against its target branch, open it on GitHub, or copy its link.
- **Start one with a written description:** right-click a local branch and choose **Open Pull Request with AI Description…**. A language model that VS Code provides, such as GitHub Copilot's, writes the title and description from the branch's commits and changes, and GitHub's new pull request page opens with them filled in. Without a model, the page opens as it does without AI.
- **Make a stack of pull requests from one branch:** right-click a local branch (in the sidebar or the graph) and choose **Create Pull Request Stack…**. The form lists the branch's commits, newest first. Tick the commits that end a pull request; the commits between two of them join the upper one, and the newest always ends the top pull request. Each one gets a branch name and a title you can edit. **Create Stack** makes the new branches at those commits (nothing is rewritten), pushes them together, opens the pull requests from the bottom up, each against the one below, and groups them as a stack on GitHub. If GitHub does not offer stacks for the repository, the pull requests are still made and chained by their targets, and you are told why they are not grouped. A branch with a merge commit, or with more than 50 commits, cannot be cut this way.
- **Quiet by default:** it uses your GitHub sign-in in VS Code, asks only for what a public repository needs and asks again for private ones, and can be turned off with `gitCheckout.pullRequests.enabled`.
- **Open on GitHub:** right-click a file for Open File on GitHub and Copy GitHub Link to File (to the selected lines), or a commit in the graph for Open Commit on GitHub. In the sidebar, **Open Remote in Browser** works for SSH and HTTPS remotes alike, and for hosts other than GitHub.

## Branches, tags, stashes, worktrees and submodules

- **Filter branches:** the filter button of the sidebar (or **Filter Branches…** on the Branches section) shows *Yours* (branches with commits of yours that the default branch lacks, found by your `user.email`), *Active* or *Stale* (changed within, or not for, three months). The sidebar and the graph list the same branches; the checked-out one always stays.
- **Branches, tags and remotes:** create, check out, rename, delete, merge, rebase, fast-forward, compare, and set upstreams.
- **Stashes:** save, apply, pop and drop.
- **Worktrees:** add, open and delete, or check a branch or pull request out into one.
- **Submodules:** add, initialize, update and sync.
- **Fetch, pull and push:** a form for the options, or Quick Fetch, Quick Pull and Quick Push for the tracked remote.

## Rebase and resolve with confidence

![The Merge modal on a conflict, with the incoming and current sides and the result](docs/screenshots/12-merge-conflict.png)

- **Interactive rebase:** reorder, squash, fix up, reword and drop commits.
- **A real merge view:** a conflicted file in the Changes list opens a Merge modal that shows the incoming and current sides next to the result. Take a side, the other or both for each conflict, or for all of them, or single lines by their numbers, or type the result. The same file also opens in VS Code's merge editor.

## Look at any commit, any file

![A file tree at a commit with a picture previewed](docs/screenshots/06-image-preview.png)

- **File Tree:** browse the repository as it was at the selected commit, and preview any file, pictures included.
- **Image diffs:** the old and the new picture, side by side.
- **Quick Launch:** one list of every repository action, plus your own commands. Press **Ctrl+Alt+Shift+K** (**Cmd+Alt+Shift+K**) or **Ctrl+Alt+G, Q**.

![Quick Launch over the graph](docs/screenshots/10-quick-launch.png)

## And the rest

- **Housekeeping:** prune stale remote-tracking branches, delete merged branches, clean untracked files, sparse checkout, garbage collection, and repository statistics, from Quick Launch.
- **Git Flow and commit signing.**
- **External diff and merge tools**, off until you turn them on.
- **Keyboard shortcuts** for every common action, which you can turn off or rebind.
- **Your own commands** in Quick Launch, with placeholders for the branch, file, URL and more.
- **Works anywhere your folder is:** Git Checkout runs on the workspace side, so Git always runs on the same machine as your folder: local, WSL, SSH, Dev Containers or Codespaces.

## Requirements

- VS Code 1.90 or newer.
- The built-in **Git** extension turned on. Do not set `git.enabled` to false; Git Checkout uses it for credentials and `git.path`.
- A Git installation on the machine that holds your folder.

## Settings

### Graph

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.graph.order` | `date` | Commit order in the graph. |
| `gitCheckout.graph.showStashes` | on | Show stashes in the graph. |
| `gitCheckout.graph.showRemoteBranches` | on | Show remote-tracking branches in the graph. |
| `gitCheckout.graph.showTags` | on | Show tags in the graph. |
| `gitCheckout.graph.showReflog` | off | Show commits that only the reflog reaches. A repository can override this. |
| `gitCheckout.graph.compactBranchLabels` | on | Show a branch and its remote-tracking branches as one label. |
| `gitCheckout.graph.githubAvatars` | on | Show authors' GitHub profile pictures for repositories on GitHub. Asks github.com which account made a commit, once per author. |
| `gitCheckout.graph.gravatar` | off | Show Gravatar images for authors. This sends a hash of each author's email to gravatar.com. |

### Fetching and cloning

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.autoFetch.enabled` | on | Fetch every open repository in the background. |
| `gitCheckout.autoFetch.intervalSeconds` | 180 | Seconds between background fetches (30 or more). |
| `gitCheckout.fetch.includeTags` | off | Fetch all tags on every fetch and auto-fetch. |
| `gitCheckout.clone.defaultFolder` | empty | Folder Clone Repository starts in. |
| `gitCheckout.network.timeoutMs` | 300000 | Timeout for fetch, pull and push. |

### Committing and branching

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.commit.pushAfterCommit` | off | Push after every commit from the Changes view (not after an amend). |
| `gitCheckout.commit.subjectWarningLength` / `subjectLengthLimit` | 50 / 70 | Hint and mark when the commit subject is longer; 0 turns it off. |
| `gitCheckout.branch.rememberCheckout` | on | Create Branch remembers whether it last checked out the new branch. |
| `gitCheckout.branch.nameSeparator` | `/` | Separator used when a new branch name is prefilled from the current branch. |
| `gitCheckout.checkout.updateSubmodules` | on | Update submodules after a checkout. |
| `gitCheckout.leanBranching.stashOnSwitch` | off | Stash a dirty working tree before checkout or pull, and pop it afterward. |
| `gitCheckout.git.skipHooks` | off | Pass `--no-verify` to commit and push. |

### Diffs

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.diff.syntaxHighlighting` / `changeMarks` | on / on | Color code in diffs; show + and − beside changed lines. |
| `gitCheckout.diff.sideBySide` / `ignoreWhitespace` / `wrapLines` / `showInvisibles` / `fullFile` | off | The diff toolbar buttons, kept as settings. |
| `gitCheckout.diff.contextLines` | 3 | Unchanged lines shown around each change (0 to 96). |

### View options

The view buttons write these settings, so they survive a reload, follow you through Settings Sync, and can be set per workspace. Change one in Settings and the open views follow.

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.changes.viewMode` | `list` | The Changes list as flat paths (`list`) or inside folders (`tree`). |
| `gitCheckout.changes.hideUntracked` / `showIgnored` | off / off | Leave untracked files out of the Changes list; list ignored files in it. |
| `gitCheckout.commitFiles.viewMode` | `flat` | The Commit view's files as one list (`flat`) or inside folders (`tree`). |
| `gitCheckout.pullRequests.showClosed` | off | List closed and merged pull requests. The Show Closed button turns it on. |

### Blame and CodeLens

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.blame.inline.enabled` | on | Show who last changed the cursor's line at its end, unless `git.blame.editorDecoration.enabled` is on. Turn it on or off with Toggle Inline Blame in Quick Launch. |
| `gitCheckout.blame.inline.format` | `{author}, {date} • {summary}` | What that text says. Use `{author}`, `{date}`, `{datetime}`, `{summary}` and `{hash}`. |
| `gitCheckout.blame.statusBar.enabled` | on | Show the same in the status bar. VS Code's Git extension has its own (`git.blame.statusBarItem.enabled`, on by default); while that is on, this one stays hidden so the status bar does not say it twice. |
| `gitCheckout.blame.hover.over` | annotation | Hover only the blame text, or anywhere on the line (`line`). |
| `gitCheckout.blame.file.format` | `{author}, {date}` | What the file blame column says for each run of lines. |
| `gitCheckout.codeLens.enabled` | off | Show the CodeLens for who changed a file, class or function last. |
| `gitCheckout.blame.ignoreRevs` | on | Leave the commits listed in the repository's `.git-blame-ignore-revs` file out of blame, so a bulk change such as a reformat does not hide who wrote the code. GitHub does the same. |

### GitHub and issue trackers

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.pullRequests.enabled` | on | List the open pull requests of a GitHub repository in the sidebar. Turn it off to hide the section and stop asking GitHub. |
| `gitCheckout.autolinks` | empty | Links for an issue tracker's references in commit messages. Each entry has a `prefix` (`JIRA-`) and a `url` with `<num>` for the number (`https://jira.example.com/browse/JIRA-<num>`), and optionally `ignoreCase` and `alphanumeric`. The names match GitLens's `autolinks`, so those entries can be copied. Reopen the Git Checkout window after changing it. |

### Other

| Setting | Default | What it does |
| --- | --- | --- |
| `gitCheckout.shortcuts.enabled` | on | Turns the Git Checkout keyboard shortcuts on or off. |
| `gitCheckout.watch.debounceMs` | 200 | How long to coalesce Git file-watch events. |
| `gitCheckout.externalDiff.enabled`, `gitCheckout.externalMerge.enabled` | off | Allow the external diff and merge tools described below. |
| `gitCheckout.customCommands` | none | Your own commands for Quick Launch. |

## Extending

**Custom commands** (`gitCheckout.customCommands`) appear in **Git Checkout: Quick Launch** and **Git Checkout: Run Custom Command…**. Each entry has a `name`, a `context` (`branch`, `file`, `submodule`, or `url`), and a `command`. Placeholders are `${branch}`, `${file}`, `${submodule}`, `${url}`, `${repo}`, and `${sha}`. A `url` command that expands to `http` or `https` opens in the browser, which covers pull requests on forges without a built-in integration. Other commands run in the integrated terminal with the repository as the working directory, on the workspace host.

**External diff and merge** stay off so the editor remains the default. Enable `gitCheckout.externalDiff.enabled` or `gitCheckout.externalMerge.enabled`, then run **Git Checkout: Open External Diff** or **Git Checkout: Open External Merge**. Those commands run `git difftool` or `git mergetool` on the workspace host. Set `diff.tool` / `diff.guitool` or `merge.tool` / `merge.guitool` first. On Remote SSH, WSL, or Dev Containers the GUI tool must be installed on that host; a tool that exists only on your local machine will not open.

**Gitignore:** **Git Checkout: Add .gitignore Template…** appends a built-in template to the repository `.gitignore`. **Git Checkout: Add to .gitignore** appends the Explorer selection, or a pattern you type.

## Keyboard shortcuts

While a Git Checkout window, its sidebar or one of its tabs has focus, these shortcuts work. On macOS use the second column.

| Windows and Linux | macOS | Action |
| --- | --- | --- |
| Ctrl+1 | Cmd+1 | Show Changes; pressed again, focus the commit message |
| Ctrl+2 | Cmd+2 | Show all commits; pressed again, jump to HEAD |
| Ctrl+0 | Cmd+0 | Reveal HEAD in the graph |
| Ctrl+Alt+Shift+K | Ctrl+Alt+Shift+K | Quick Launch |
| Ctrl+F | Cmd+F | Search commits |
| F3, Shift+F3 | F3, Shift+F3 | Next, previous search result (Enter and Shift+Enter in the search field) |
| Ctrl+C | Cmd+C | Copy the selected commit's hash (in the Changes lists, the file path) |
| Delete | Backspace | Remove the selected commit's branch or stash (also in the sidebar) |
| Ctrl+Shift+A | Cmd+Shift+A | Filter the graph by the active branch |
| Ctrl+Enter | Cmd+Enter | Commit |
| Ctrl+Shift+Enter | Cmd+Shift+Enter | Commit and push |
| Ctrl+Shift+S | Cmd+S | Stage or unstage the selected files |
| Ctrl+Alt+Shift+S | Cmd+Alt+Shift+S | Stage all |
| Backspace, Ctrl+Shift+D | Backspace, Cmd+Shift+D | Discard the selected files |
| Ctrl+O | Cmd+Alt+Shift+O | Open the selected file |
| Ctrl+D | Cmd+D | Open the selected file in the external diff tool |
| Ctrl+Alt+G, R | Cmd+Alt+G, R | Refresh |
| Ctrl+Alt+G, N | Cmd+Alt+G, N | Clone a repository |
| Ctrl+Alt+G, Shift+N | Cmd+Alt+G, Shift+N | Initialize a repository |
| Ctrl+Alt+G, O | Cmd+Alt+G, O | Open a repository |
| Ctrl+Alt+G, B | Cmd+Alt+G, B | Checkout a branch |
| Ctrl+Alt+G, F | Cmd+Alt+G, F | Fetch |
| Ctrl+Alt+Shift+F | Cmd+Alt+Shift+F | Quick Fetch: the tracked remote, no form |
| Ctrl+Alt+G, L | Cmd+Alt+G, L | Pull |
| Ctrl+Alt+Shift+L | Cmd+Alt+Shift+L | Quick Pull |
| Ctrl+Alt+G, P | Cmd+Alt+G, P | Push |
| Ctrl+Alt+Shift+P | Cmd+Alt+Shift+P | Quick Push |
| Ctrl+Alt+G, Shift+B | Cmd+Alt+G, Shift+B | New branch |
| Ctrl+Alt+G, T | Cmd+Alt+G, T | New tag |
| Ctrl+Alt+G, H | Cmd+Alt+G, H | Save stash |
| Ctrl+Alt+Shift+H | Cmd+Alt+Shift+H | Quick Stash: stash everything, no form |
| Ctrl+Alt+O | Cmd+Ctrl+O | Reveal the repository in the file manager |
| Ctrl+Alt+T | Cmd+Ctrl+T | Open the repository in a terminal |

Tabs, Zoom and Preferences (Ctrl+Tab, Ctrl+W, Ctrl+=, Ctrl+-, Ctrl+,) are VS Code's own and work as usual.

The repository actions (checkout, fetch, pull, push, stash, tag, clone and the rest) are chords: press Ctrl+Alt+G (Cmd+Alt+G on macOS), release it, then press the letter. That leaves VS Code's own Ctrl+P, Ctrl+B, Ctrl+Shift+P and the like alone. Outside those places VS Code's own keys are untouched. To turn all of them off, clear
`gitCheckout.shortcuts.enabled`. To change one, run **Git Checkout: Keyboard Shortcuts** from the Command Palette. It opens VS Code's Keyboard
Shortcuts editor filtered to this extension, where you can rebind or remove any of them like any other shortcut.

## Remote workspaces

Git Checkout is a workspace extension. On WSL, SSH, Dev Containers and Codespaces it runs on the remote machine, so Git, the folder picker and the clone destination are all on that machine. Quick Launch words its Reveal action neutrally ("Reveal in File Manager") in a remote window.

### Git path

Git Checkout runs git with `api.git.path` from `vscode.git` on the workspace host. A Windows drive-letter or UNC path is used only when that host is Windows. On WSL, Linux SSH, and a Linux Dev Container, that path is ignored, commands stay unavailable, and the Git Checkout output explains why.

Confirm the host:

1. **Developer: Show Running Extensions** lists **Git Checkout** (`rkonit.gitcheckout`) on the **remote** host, with extension kind **workspace**.
2. **Git Checkout: Show Output**, or the status-bar tooltip, shows `remote`, `extension kind`, and `git.path`. `git.path` must be a binary on that host.

If `git.path` is `(unavailable)` and the output mentions a Windows path, `vscode.git` reported your local Windows git. On the remote, set `git.path` to that host's git (or clear the User value) and reload the window.

## Privacy

This extension does not collect telemetry. The only requests it makes on its own are for authors' pictures: for a repository on GitHub it asks github.com which account made a commit, once per author, and loads that account's picture (turn off with `gitCheckout.graph.githubAvatars`); and it loads Gravatar images when `gitCheckout.graph.gravatar` is on. The Pull Requests section asks api.github.com for the open pull requests of the repository, with your GitHub sign-in in VS Code, when the sidebar shows (turn off with `gitCheckout.pullRequests.enabled`). Creating pull requests from a stack form pushes to your remote and calls api.github.com only when you press **Create Stack**. Background fetch talks only to your own remotes.

## Contributing

Build and test instructions are in [CONTRIBUTING.md](CONTRIBUTING.md). Open and planned work is in the [GitHub issues](https://github.com/save-workspace-as/git-checkout/issues).

## License

MIT
