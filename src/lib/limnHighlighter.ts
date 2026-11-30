/**
 * limn-backed syntax highlighting shared by the code browser and diffs.
 *
 * limn is a small lexical tokenizer (no AST, no regex engine). We expose its
 * registry plus a drop-in `@git-diff-view/lowlight` replacement so diffs never
 * load highlight.js/lowlight.
 */
import { kindName, TokenKind, type Token } from 'limn-hl';
import { all } from 'limn-hl/lang';
import type {
  DiffAST,
  DiffHighlighter,
  SyntaxLine,
  SyntaxNode,
} from '@git-diff-view/react';

export const limnRegistry = all();

export function limnTokens(code: string, lang: string): Token[] {
  return limnRegistry.tokenize(
    code,
    limnRegistry.lookup(lang) ? lang : 'plain',
  );
}

export function tokenClass(tok: Token): string | null {
  return tok.kind === TokenKind.Plain ? null : `limn-${kindName(tok.kind)}`;
}

let maxLineToIgnoreSyntax = 2000;
let ignoreSyntaxHighlightList: (string | RegExp)[] = [];

type HastText = { type: 'text'; value: string };
type HastElement = {
  type: 'element';
  tagName: 'span';
  properties: { className: string[] };
  children: HastText[];
};
type HastRoot = { type: 'root'; children: Array<HastText | HastElement> };

function buildAst(raw: string, lang: string): HastRoot {
  return {
    type: 'root',
    children: limnTokens(raw, lang).map((tok) => {
      const value = raw.slice(tok.start, tok.end);
      const cls = tokenClass(tok);
      if (cls === null) return { type: 'text', value };
      return {
        type: 'element',
        tagName: 'span',
        properties: { className: [cls] },
        children: [{ type: 'text', value }],
      };
    }),
  };
}

function getAST(
  raw: string,
  fileName?: string,
  lang?: string,
): DiffAST | undefined {
  if (
    fileName &&
    ignoreSyntaxHighlightList.some((item) =>
      item instanceof RegExp ? item.test(fileName) : item === fileName,
    )
  ) {
    return undefined;
  }
  return buildAst(raw, lang ?? 'plain') as unknown as DiffAST;
}

/**
 * Split a limn-shaped AST into the line/node model `@git-diff-view` expects.
 * Adapted from `@git-diff-view/lowlight` (MIT) for our simpler spans.
 */
export function processAST(ast: DiffAST): {
  syntaxFileObject: Record<number, SyntaxLine>;
  syntaxFileLineNumber: number;
} {
  let lineNumber = 1;
  const syntaxObj: Record<number, SyntaxLine> = {};

  const loopAST = (nodes: SyntaxNode[], wrapper?: SyntaxNode) => {
    for (const node of nodes) {
      if (node.type === 'text') {
        if (!node.value.includes('\n')) {
          const valueLength = node.value.length;
          const line = syntaxObj[lineNumber];
          if (!line) {
            node.startIndex = 0;
            node.endIndex = valueLength - 1;
            syntaxObj[lineNumber] = {
              value: node.value,
              lineNumber,
              valueLength,
              nodeList: [{ node, wrapper }],
            };
          } else {
            node.startIndex = line.valueLength;
            node.endIndex = node.startIndex + valueLength - 1;
            line.value += node.value;
            line.valueLength += valueLength;
            line.nodeList.push({ node, wrapper });
          }
          node.lineNumber = lineNumber;
          continue;
        }

        const lines = node.value.split('\n');
        node.children = node.children ?? [];
        for (let i = 0; i < lines.length; i++) {
          const value = i === lines.length - 1 ? lines[i]! : `${lines[i]!}\n`;
          const currentLine = i === 0 ? lineNumber : ++lineNumber;
          const valueLength = value.length;
          const text: SyntaxNode = {
            type: 'text',
            value,
            startIndex: Infinity,
            endIndex: Infinity,
            lineNumber: currentLine,
          };
          const line = syntaxObj[currentLine];
          if (!line) {
            text.startIndex = 0;
            text.endIndex = valueLength - 1;
            syntaxObj[currentLine] = {
              value,
              lineNumber: currentLine,
              valueLength,
              nodeList: [{ node: text, wrapper }],
            };
          } else {
            text.startIndex = line.valueLength;
            text.endIndex = text.startIndex + valueLength - 1;
            line.value += value;
            line.valueLength += valueLength;
            line.nodeList.push({ node: text, wrapper });
          }
          node.children.push(text);
        }
        node.lineNumber = lineNumber;
        continue;
      }

      if (node.children) {
        loopAST(node.children, node);
        node.lineNumber = lineNumber;
      }
    }
  };

  loopAST(ast.children as SyntaxNode[]);
  return { syntaxFileObject: syntaxObj, syntaxFileLineNumber: lineNumber };
}

/**
 * Drop-in `@git-diff-view/lowlight` highlighter backed by limn.
 * Unknown ids fall back to limn's `plain` grammar instead of guessing.
 */
export const limnDiffHighlighter: DiffHighlighter = {
  name: 'limn',
  type: 'class',
  get maxLineToIgnoreSyntax() {
    return maxLineToIgnoreSyntax;
  },
  setMaxLineToIgnoreSyntax(value) {
    maxLineToIgnoreSyntax = value;
  },
  get ignoreSyntaxHighlightList() {
    return ignoreSyntaxHighlightList;
  },
  setIgnoreSyntaxHighlightList(value) {
    ignoreSyntaxHighlightList = value;
  },
  getAST: getAST as DiffHighlighter['getAST'],
  processAST,
  hasRegisteredCurrentLang: () => true,
  getHighlighterEngine() {
    throw new Error('limn has no lowlight engine');
  },
};

/** Default highlighter consumed by `@git-diff-view/core` through our alias. */
export const highlighter = limnDiffHighlighter;

/** Shape-compatible stand-in for the version string some callers import. */
export const versions = 'limn';
