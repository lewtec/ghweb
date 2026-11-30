import { splitLines, type Token } from 'limn-hl';
import { langFromPath } from '@/lib/diffLang';
import { limnTokens, tokenClass } from '@/lib/limnHighlighter';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderLine(
  code: string,
  start: number,
  end: number,
  tokens: readonly Token[],
): string {
  let html = '';
  let cursor = start;

  for (const tok of tokens) {
    const tokStart = Math.max(tok.start, start);
    const tokEnd = Math.min(tok.end, end);
    if (tokEnd <= cursor || tokStart >= end) continue;

    if (tokStart > cursor) {
      html += escapeHtml(code.slice(cursor, tokStart));
    }

    const text = escapeHtml(code.slice(tokStart, tokEnd));
    const cls = tokenClass(tok);
    html += cls === null ? text : `<span class="${cls}">${text}</span>`;
    cursor = tokEnd;
  }

  if (cursor < end) html += escapeHtml(code.slice(cursor, end));
  return html;
}

/**
 * Highlight a whole file and return one HTML fragment per line (limn classes).
 */
export function highlightFileToLines(
  code: string,
  path: string,
): { lang: string; lines: string[] } {
  const lang = langFromPath(path);
  const rawLines = code.split('\n');
  const lineTokens = splitLines(code, limnTokens(code, lang));

  const starts: number[] = [];
  let offset = 0;
  for (const line of rawLines) {
    starts.push(offset);
    offset += line.length + 1;
  }

  const lines = rawLines.map((line, i) => {
    const start = starts[i]!;
    return renderLine(code, start, start + line.length, lineTokens[i] ?? []);
  });

  return { lang, lines };
}
