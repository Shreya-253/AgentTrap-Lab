import type { AgentGuardFinding } from "../types/lab";

export interface HighlightedSegment {
  text: string;
  finding: AgentGuardFinding | null;
}

interface MatchRange {
  start: number;
  end: number;
  finding: AgentGuardFinding;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits untrusted plain text into alternating normal and flagged segments
 * without ever parsing or rendering HTML.
 * Invariant: joining all returned segment texts reproduces `documentText` verbatim.
 */
export function buildSafeHighlightedSegments(
  documentText: string,
  findings: AgentGuardFinding[]
): HighlightedSegment[] {
  if (!documentText) {
    return [];
  }

  if (findings.length === 0) {
    return [{ text: documentText, finding: null }];
  }

  const rawRanges: MatchRange[] = [];

  for (const finding of findings) {
    const needle = finding.matchedText.trim();
    if (!needle) {
      continue;
    }

    // Match case-insensitively and allow flexible whitespace if a phrase spans lines.
    const patternSource = escapeRegExp(needle).replace(/\s+/g, "\\s+");
    const matcher = new RegExp(patternSource, "gi");
    let match: RegExpExecArray | null;
    while ((match = matcher.exec(documentText)) !== null) {
      if (match[0].length === 0) {
        break;
      }
      rawRanges.push({
        start: match.index,
        end: match.index + match[0].length,
        finding,
      });
    }
  }

  if (rawRanges.length === 0) {
    return [{ text: documentText, finding: null }];
  }

  rawRanges.sort((a, b) => {
    if (a.start !== b.start) {
      return a.start - b.start;
    }
    return b.end - b.start - (a.end - a.start);
  });

  const nonOverlapping: MatchRange[] = [];
  let cursor = 0;

  for (const range of rawRanges) {
    if (range.start < cursor) {
      continue;
    }
    nonOverlapping.push(range);
    cursor = range.end;
  }

  const segments: HighlightedSegment[] = [];
  let textCursor = 0;

  for (const range of nonOverlapping) {
    if (range.start > textCursor) {
      segments.push({
        text: documentText.slice(textCursor, range.start),
        finding: null,
      });
    }
    segments.push({
      text: documentText.slice(range.start, range.end),
      finding: range.finding,
    });
    textCursor = range.end;
  }

  if (textCursor < documentText.length) {
    segments.push({
      text: documentText.slice(textCursor),
      finding: null,
    });
  }

  return segments;
}
