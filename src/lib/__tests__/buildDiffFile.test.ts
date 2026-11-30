import { describe, expect, it } from 'vitest';
import { buildDiffFile } from '../buildDiffFile';
import { normalizeGithubPatch } from '../githubPatch';

describe('buildDiffFile', () => {
  it('builds diff lines with the limn highlighter', () => {
    const patch = ['@@ -1,2 +1,2 @@', ' keep', '-old', '+new'].join('\n');
    const hunks = normalizeGithubPatch(patch, 'src/a.ts');
    const { diffFile, parseError } = buildDiffFile({
      hunks,
      oldName: 'src/a.ts',
      newName: 'src/a.ts',
      path: 'src/a.ts',
      theme: 'light',
    });

    expect(parseError).toBeNull();
    expect(diffFile).not.toBeNull();
    expect(diffFile!._getHighlighterName()).toBe('limn');
    expect(diffFile!.unifiedLineLength).toBeGreaterThan(0);
  });
});
