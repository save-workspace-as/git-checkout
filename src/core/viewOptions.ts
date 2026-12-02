import * as vscode from 'vscode';
import { DEFAULT_CHANGES_VIEW, type ChangesViewOptions } from '../shared/changes/changesProtocol';
import { DEFAULT_COMMIT_DIFF_VIEW, type CommitDiffViewOptions } from '../shared/diff/commitDiffPresentation';
import { parseStoredCommitFileListMode, type CommitFileListMode } from '../shared/history/commitFileList';

/**
 * The view options a toolbar button flips (tree or list, side by side, wrap, …) are ordinary settings, so they show up in
 * Settings and `settings.json`, sync with Settings Sync, and can be set per workspace. A button writes the setting; a change
 * made in Settings reaches the open views through `affectsViewOptions`.
 */
const CHANGES = 'gitCheckout.changes';
const COMMIT_FILES = 'gitCheckout.commitFiles';
const DIFF = 'gitCheckout.diff';

/** Whether a settings change touches one of the view options. */
export function affectsViewOptions(event: vscode.ConfigurationChangeEvent): boolean {
  return [CHANGES, COMMIT_FILES, DIFF].some((section) => event.affectsConfiguration(section));
}

function flag(config: vscode.WorkspaceConfiguration, key: string, fallback: boolean): boolean {
  const value = config.get<unknown>(key);
  return typeof value === 'boolean' ? value : fallback;
}

export function readChangesView(): ChangesViewOptions {
  const config = vscode.workspace.getConfiguration(CHANGES);
  const mode = config.get<unknown>('viewMode');
  return {
    mode: mode === 'tree' || mode === 'list' ? mode : DEFAULT_CHANGES_VIEW.mode,
    hideUntracked: flag(config, 'hideUntracked', DEFAULT_CHANGES_VIEW.hideUntracked),
    showIgnored: flag(config, 'showIgnored', DEFAULT_CHANGES_VIEW.showIgnored),
  };
}

export function saveChangesView(options: ChangesViewOptions): Promise<void> {
  return inOrder(async () => {
    const config = vscode.workspace.getConfiguration(CHANGES);
    await Promise.all([
      writeIfChanged(config, 'viewMode', options.mode),
      writeIfChanged(config, 'hideUntracked', options.hideUntracked),
      writeIfChanged(config, 'showIgnored', options.showIgnored),
    ]);
  });
}

/** The diff options of the settings; `swapped` is not one, it lasts as long as the window. */
export function readCommitDiffView(swapped = false): CommitDiffViewOptions {
  const config = vscode.workspace.getConfiguration(DIFF);
  const context = config.get<unknown>('contextLines');
  const sideBySide = flag(config, 'sideBySide', DEFAULT_COMMIT_DIFF_VIEW.sideBySide);
  return {
    ignoreWhitespace: flag(config, 'ignoreWhitespace', DEFAULT_COMMIT_DIFF_VIEW.ignoreWhitespace),
    contextLines:
      typeof context === 'number' && Number.isInteger(context) && context >= 0 && context <= 96
        ? context
        : DEFAULT_COMMIT_DIFF_VIEW.contextLines,
    fullFile: flag(config, 'fullFile', DEFAULT_COMMIT_DIFF_VIEW.fullFile),
    showInvisibles: flag(config, 'showInvisibles', DEFAULT_COMMIT_DIFF_VIEW.showInvisibles),
    wrapLines: flag(config, 'wrapLines', DEFAULT_COMMIT_DIFF_VIEW.wrapLines),
    sideBySide,
    swapped: sideBySide && swapped,
  };
}

export function saveCommitDiffView(options: CommitDiffViewOptions): Promise<void> {
  return inOrder(async () => {
    const config = vscode.workspace.getConfiguration(DIFF);
    await Promise.all([
      writeIfChanged(config, 'ignoreWhitespace', options.ignoreWhitespace),
      writeIfChanged(config, 'contextLines', options.contextLines),
      writeIfChanged(config, 'fullFile', options.fullFile),
      writeIfChanged(config, 'showInvisibles', options.showInvisibles),
      writeIfChanged(config, 'wrapLines', options.wrapLines),
      writeIfChanged(config, 'sideBySide', options.sideBySide),
    ]);
  });
}

export function readCommitFileListMode(): CommitFileListMode {
  return parseStoredCommitFileListMode(vscode.workspace.getConfiguration(COMMIT_FILES).get<unknown>('viewMode'));
}

export function saveCommitFileListMode(mode: CommitFileListMode): Promise<void> {
  return inOrder(() => writeIfChanged(vscode.workspace.getConfiguration(COMMIT_FILES), 'viewMode', mode));
}

let lastSave: Promise<unknown> = Promise.resolve();

/**
 * Runs saves one after another. A save reads the settings to see whether its value is already there, so one that starts
 * while an earlier write is under way would read the old value, skip its write, and let the earlier one win.
 */
function inOrder(save: () => Promise<void>): Promise<void> {
  const run = lastSave.then(save, save);
  lastSave = run.catch(() => undefined);
  return run;
}

/**
 * Writes where the person's value already lives (the workspace when the workspace sets it, else the user settings), and
 * does nothing when the value is already there, so a button does not add a line to settings.json for a default.
 */
async function writeIfChanged(config: vscode.WorkspaceConfiguration, key: string, value: unknown): Promise<void> {
  if (config.get<unknown>(key) === value) {
    return;
  }
  const inspected = config.inspect<unknown>(key);
  const target =
    inspected?.workspaceFolderValue !== undefined
      ? vscode.ConfigurationTarget.WorkspaceFolder
      : inspected?.workspaceValue !== undefined
        ? vscode.ConfigurationTarget.Workspace
        : vscode.ConfigurationTarget.Global;
  await config.update(key, value, target);
}

/** What earlier versions kept in the extension's own storage; moved into settings once, then forgotten. */
const LEGACY_KEYS = {
  changes: 'gitCheckout.changesView',
  diff: 'gitCheckout.commitDiffView',
  commitFiles: 'gitCheckout.commitFileListMode',
} as const;

/** Moves the options saved by earlier versions into settings, never over a value the person has set. */
export async function migrateLegacyViewOptions(state: vscode.Memento): Promise<void> {
  const explicit = (section: string, key: string): boolean => {
    const inspected = vscode.workspace.getConfiguration(section).inspect<unknown>(key);
    return inspected?.globalValue !== undefined || inspected?.workspaceValue !== undefined || inspected?.workspaceFolderValue !== undefined;
  };
  const move = async (section: string, values: Record<string, unknown>): Promise<void> => {
    const config = vscode.workspace.getConfiguration(section);
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined && !explicit(section, key)) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
    }
  };
  const changes = state.get<Record<string, unknown>>(LEGACY_KEYS.changes);
  if (changes && typeof changes === 'object') {
    await move(CHANGES, { viewMode: changes.mode, hideUntracked: changes.hideUntracked, showIgnored: changes.showIgnored });
  }
  const diff = state.get<Record<string, unknown>>(LEGACY_KEYS.diff);
  if (diff && typeof diff === 'object') {
    await move(DIFF, {
      ignoreWhitespace: diff.ignoreWhitespace,
      contextLines: diff.contextLines,
      fullFile: diff.fullFile,
      showInvisibles: diff.showInvisibles,
      wrapLines: diff.wrapLines,
      sideBySide: diff.sideBySide,
    });
  }
  const files = state.get<string>(LEGACY_KEYS.commitFiles);
  if (files !== undefined) {
    await move(COMMIT_FILES, { viewMode: files });
  }
  for (const key of Object.values(LEGACY_KEYS)) {
    if (state.get(key) !== undefined) {
      await state.update(key, undefined);
    }
  }
}
