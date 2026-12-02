import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { parseStoredCommitFileListMode } from './commitFileList';

describe('parseStoredCommitFileListMode', () => {
  it('restores a saved tree mode, and falls back to the flat list for anything else', () => {
    assert.equal(parseStoredCommitFileListMode('tree'), 'tree');
    assert.equal(parseStoredCommitFileListMode('flat'), 'flat');
    assert.equal(parseStoredCommitFileListMode(undefined), 'flat');
    assert.equal(parseStoredCommitFileListMode('grid'), 'flat');
    assert.equal(parseStoredCommitFileListMode(42), 'flat');
  });
});
