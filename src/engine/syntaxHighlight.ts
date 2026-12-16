import type { Language } from '../types/puzzle';

export type SyntaxTokenType =
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'comment'
  | 'preprocessor'
  | 'operator'
  | 'plain';

export interface SyntaxToken {
  text: string;
  type: SyntaxTokenType;
}

const KEYWORDS: Record<Language, Set<string>> = {
  python: new Set([
    'def',
    'return',
    'for',
    'in',
    'if',
    'elif',
    'else',
    'and',
    'or',
    'not',
    'is',
    'lambda',
    'True',
    'False',
    'None',
    'import',
    'from',
    'as',
    'while',
    'class',
    'pass',
    'break',
    'continue',
  ]),
  javascript: new Set([
    'function',
    'const',
    'let',
    'var',
    'return',
    'if',
    'else',
    'for',
    'while',
    'true',
    'false',
    'null',
    'undefined',
    'new',
    'typeof',
    'class',
    'import',
    'export',
  ]),
  cpp: new Set([
    'int',
    'double',
    'float',
    'bool',
    'char',
    'void',
    'return',
    'if',
    'else',
    'for',
    'while',
    'true',
    'false',
    'nullptr',
    'static_cast',
    'const',
    'auto',
    'struct',
    'class',
  ]),
  csharp: new Set([
    'using',
    'class',
    'struct',
    'static',
    'void',
    'public',
    'private',
    'return',
    'if',
    'else',
    'for',
    'while',
    'new',
    'var',
    'int',
    'string',
    'bool',
    'true',
    'false',
    'null',
    'ref',
    'out',
  ]),
};

const TYPES_AND_BUILTINS: Record<Language, Set<string>> = {
  python: new Set(['print', 'range', 'len', 'list', 'dict', 'int', 'str', 'bool']),
  javascript: new Set(['console', 'log', 'Array', 'Math', 'Number', 'String', 'Object']),
  cpp: new Set(['std', 'cout', 'endl', 'string', 'vector', 'main']),
  csharp: new Set(['System', 'Linq', 'Console', 'WriteLine', 'Program', 'Main', 'Select', 'Join', 'Trim', 'ToLower', 'TrimEnd', 'Length']),
};

export function highlightLine(line: string, language: Language): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  const kw = KEYWORDS[language];
  const builtins = TYPES_AND_BUILTINS[language];

  let i = 0;
  while (i < line.length) {
    // Preprocessor for C++
    if (language === 'cpp' && i === 0 && line.trimStart().startsWith('#')) {
      tokens.push({ text: line, type: 'preprocessor' });
      break;
    }

    // Comments
    if (
      (language === 'python' && line[i] === '#') ||
      (language !== 'python' && line[i] === '/' && line[i + 1] === '/')
    ) {
      tokens.push({ text: line.slice(i), type: 'comment' });
      break;
    }

    // Interpolated string prefix $"..." in C#
    if (language === 'csharp' && line[i] === '$' && line[i + 1] === '"') {
      let j = i + 2;
      while (j < line.length && line[j] !== '"') {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ text: line.slice(i, j + 1), type: 'string' });
      i = j + 1;
      continue;
    }

    // Strings ("..." or '...')
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ text: line.slice(i, j + 1), type: 'string' });
      i = j + 1;
      continue;
    }

    // Numbers
    if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[\d.]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), type: 'number' });
      i = j;
      continue;
    }

    // Identifiers / Keywords
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (kw.has(word)) {
        tokens.push({ text: word, type: 'keyword' });
      } else if (builtins.has(word)) {
        tokens.push({ text: word, type: 'type' });
      } else {
        tokens.push({ text: word, type: 'plain' });
      }
      i = j;
      continue;
    }

    // Operators
    if (/[=<>!+\-*/%&|?:.]/.test(line[i])) {
      tokens.push({ text: line[i], type: 'operator' });
      i++;
      continue;
    }

    // Whitespace & punctuation
    let j = i;
    while (
      j < line.length &&
      !/[A-Za-z0-9_"'#/=<>!+\-*/%&|?:.$]/.test(line[j])
    ) {
      j++;
    }
    if (j === i) j++;
    tokens.push({ text: line.slice(i, j), type: 'plain' });
    i = j;
  }

  return tokens;
}

export const TOKEN_CLASSES: Record<SyntaxTokenType, string> = {
  keyword: 'text-violet-400 font-medium',
  type: 'text-sky-300',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  comment: 'text-slate-500 italic',
  preprocessor: 'text-rose-400',
  operator: 'text-cyan-300',
  plain: 'text-slate-200',
};
