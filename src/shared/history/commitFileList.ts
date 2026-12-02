/** How a commit's changed files are listed: one flat list, or inside their folders. */
export type CommitFileListMode = 'flat' | 'tree';

/** Restores a saved mode, falling back to the flat list for anything else. */
export function parseStoredCommitFileListMode(value: unknown): CommitFileListMode {
  return value === 'tree' ? 'tree' : 'flat';
}
