import type { Language } from '../types/puzzle';

export interface LineSyntaxResult {
  lineNumber: number;
  error?: string;
}

function hasUnclosedQuote(line: string): boolean {
  let activeQuote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '\\') {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      if (activeQuote === ch) {
        activeQuote = null;
      } else if (activeQuote === null) {
        activeQuote = ch;
      }
    }
  }
  return activeQuote !== null;
}

function checkLineLocal(trimmed: string, language: Language): string | undefined {
  if (!trimmed) return undefined;

  if (hasUnclosedQuote(trimmed)) {
    return 'Unclosed string quote';
  }

  // Check local paren/bracket balance for obvious extra closers
  let parens = 0;
  let brackets = 0;
  let inQuote: string | null = null;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '\\') {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = inQuote === ch ? null : inQuote ?? ch;
      continue;
    }
    if (inQuote) continue;
    if (ch === '(') parens++;
    else if (ch === ')') parens--;
    else if (ch === '[') brackets++;
    else if (ch === ']') brackets--;
    if (parens < 0) return 'Unexpected )';
    if (brackets < 0) return 'Unexpected ]';
  }
  if (parens > 0) return 'Unclosed (';
  if (brackets > 0) return 'Unclosed [';

  if (language === 'python') {
    if (/^(if|elif|else|for|while|def)\b/.test(trimmed) && !trimmed.endsWith(':')) {
      return 'Missing : at end of block header';
    }
  }

  if (language === 'csharp' || language === 'cpp') {
    const isBlockOrBrace =
      trimmed === '{' ||
      trimmed === '}' ||
      trimmed.endsWith('{') ||
      trimmed.endsWith('}') ||
      /^(if|else|for|foreach|while)\b/.test(trimmed);
    if (!isBlockOrBrace && !trimmed.endsWith(';')) {
      return 'Missing ;';
    }
  }

  return undefined;
}

export function checkCodeSyntax(
  code: string,
  language: Language
): Map<number, string> {
  const errors = new Map<number, string>();
  const lines = code.split(/\r?\n/);

  let braceBalance = 0;
  let lastNonEmptyLine = 0;

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    lastNonEmptyLine = lineNum;

    const localErr = checkLineLocal(trimmed, language);
    if (localErr) {
      errors.set(lineNum, localErr);
    }

    // Track curly braces across lines
    let inQuote: string | null = null;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inQuote = inQuote === ch ? null : inQuote ?? ch;
        continue;
      }
      if (inQuote) continue;
      if (ch === '{') braceBalance++;
      else if (ch === '}') braceBalance--;
      if (braceBalance < 0 && !errors.has(lineNum)) {
        errors.set(lineNum, 'Unexpected }');
      }
    }
  });

  if (braceBalance > 0 && lastNonEmptyLine > 0 && !errors.has(lastNonEmptyLine)) {
    errors.set(lastNonEmptyLine, 'Unclosed {');
  }

  return errors;
}
