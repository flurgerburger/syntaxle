const COMPOUND_IDENTIFIERS = [
  'console.log',
  'Console.WriteLine',
  'arr.Length',
  'std::cout',
  'std::endl',
  'std::cin',
  'std::string',
];

const MULTI_CHAR_OPS = [
  '===',
  '!==',
  '==',
  '!=',
  '<=',
  '>=',
  '&&',
  '||',
  '??',
  '+=',
  '-=',
  '*=',
  '/=',
  '//',
  '++',
  '--',
  '<<',
  '>>',
  '=>',
  '**',
  '::',
];

/**
 * Deterministically splits typed code into meaningful tokens, ignoring
 * cosmetic whitespace and line breaks.
 */
export function tokenizeCodeInput(raw: string): string[] {
  const tokens: string[] = [];
  let i = 0;

  while (i < raw.length) {
    // Skip whitespace
    if (/\s/.test(raw[i])) {
      i++;
      continue;
    }

    // String literal ("..." or '...')
    if (raw[i] === '"' || raw[i] === "'") {
      const quote = raw[i];
      let j = i + 1;
      while (j < raw.length && raw[j] !== quote) {
        if (raw[j] === '\\') j++;
        j++;
      }
      const end = j < raw.length ? j + 1 : raw.length;
      tokens.push(raw.slice(i, end));
      i = end;
      continue;
    }

    // Known compound identifiers (console.log, std::cout, etc.)
    const compound = COMPOUND_IDENTIFIERS.find(
      (id) =>
        raw.startsWith(id, i) &&
        (i + id.length >= raw.length || !/[A-Za-z0-9_]/.test(raw[i + id.length]))
    );
    if (compound) {
      tokens.push(compound);
      i += compound.length;
      continue;
    }

    // Multi-character operators
    const multiOp = MULTI_CHAR_OPS.find((op) => raw.startsWith(op, i));
    if (multiOp) {
      tokens.push(multiOp);
      i += multiOp.length;
      continue;
    }

    // Numbers (integers & floats)
    if (/\d/.test(raw[i])) {
      let j = i;
      while (j < raw.length && /\d/.test(raw[j])) j++;
      if (raw[j] === '.' && /\d/.test(raw[j + 1] ?? '')) {
        j++;
        while (j < raw.length && /\d/.test(raw[j])) j++;
      }
      tokens.push(raw.slice(i, j));
      i = j;
      continue;
    }

    // Identifiers / keywords
    if (/[A-Za-z_]/.test(raw[i])) {
      let j = i;
      while (j < raw.length && /[A-Za-z0-9_]/.test(raw[j])) j++;
      tokens.push(raw.slice(i, j));
      i = j;
      continue;
    }

    // Single-character punctuation or operator
    tokens.push(raw[i]);
    i++;
  }

  return tokens;
}

const NO_SPACE_BEFORE = new Set(['(', ')', '[', ']', '{', '}', ';', ',', '.', ':']);
const NO_SPACE_AFTER = new Set(['(', '[', '{', '.']);

/**
 * Appends a clicked hint-bank token to the player's typed code string
 * with natural spacing.
 */
export function appendTokenToCode(current: string, token: string): string {
  const trimmedEnd = current.trimEnd();
  if (!trimmedEnd) return token;

  const lastChar = trimmedEnd[trimmedEnd.length - 1];
  if (NO_SPACE_BEFORE.has(token) || NO_SPACE_AFTER.has(lastChar)) {
    return `${trimmedEnd}${token}`;
  }
  return `${trimmedEnd} ${token}`;
}
