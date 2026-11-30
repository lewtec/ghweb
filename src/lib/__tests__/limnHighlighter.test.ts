import { describe, expect, it } from 'vitest';
import { limnDiffHighlighter } from '../limnHighlighter';

describe('limnDiffHighlighter', () => {
  it('builds limn classes for a supported language', () => {
    const ast = limnDiffHighlighter.getAST(
      'const x = 1;\nfunction f() { return x; }\n',
      'a.ts',
      'ts',
    );
    expect(ast).toBeDefined();
    const { syntaxFileObject } = limnDiffHighlighter.processAST(ast!);
    const classes = Object.values(syntaxFileObject)
      .flatMap((line) => line.nodeList)
      .map(({ wrapper }) => wrapper?.properties?.className ?? [])
      .flat();
    expect(classes).toContain('limn-kwd');
    expect(classes).toContain('limn-num');
  });

  it('falls back to plain for unknown language ids', () => {
    const ast = limnDiffHighlighter.getAST(
      'not a known language\n',
      'x',
      'nope',
    );
    const { syntaxFileObject } = limnDiffHighlighter.processAST(ast!);
    const classes = Object.values(syntaxFileObject)
      .flatMap((line) => line.nodeList)
      .map(({ wrapper }) => wrapper?.properties?.className ?? [])
      .flat();
    expect(classes).toEqual([]);
    expect(limnDiffHighlighter.hasRegisteredCurrentLang('nope')).toBe(true);
  });
});
