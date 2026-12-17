import type { Language } from '../types/puzzle';

const RESERVED_IDENTIFIERS: Record<Language, Set<string>> = {
  python: new Set([
    'print', 'return', 'def', 'for', 'in', 'if', 'elif', 'else', 'while',
    'and', 'or', 'not', 'is', 'lambda', 'True', 'False', 'None', 'range', 'len', 'sum',
  ]),
  javascript: new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'of',
    'while', 'true', 'false', 'null', 'undefined', 'console.log', 'length',
  ]),
  csharp: new Set([
    'int', 'string', 'double', 'bool', 'var', 'for', 'foreach', 'in', 'while',
    'if', 'else', 'return', 'true', 'false', 'null', 'Console.WriteLine', 'arr.Length',
  ]),
  cpp: new Set([
    'int', 'double', 'bool', 'auto', 'if', 'else', 'for', 'while', 'return',
    'true', 'false', 'nullptr', 'static_cast', 'std::string', 'std::cout', 'std::endl', 'std::cin',
  ]),
};

function isIdentifierToken(tok: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(tok);
}

/**
 * Expands `x++` -> `x += 1` and `x = x +` -> `x +=` (and `*`)
 * across a token stream so equivalent accumulator forms match.
 */
export function normalizeSemanticTokens(tokens: string[]): string[] {
  const out: string[] = [];
  let i = 0;

  while (i < tokens.length) {
    // `<ident> ++` -> `<ident> += 1`
    if (
      i + 1 < tokens.length &&
      isIdentifierToken(tokens[i]) &&
      tokens[i + 1] === '++'
    ) {
      out.push(tokens[i], '+=', '1');
      i += 2;
      continue;
    }

    // `<ident> = <ident> +` -> `<ident> +=` (or `*`)
    if (
      i + 3 < tokens.length &&
      isIdentifierToken(tokens[i]) &&
      tokens[i + 1] === '=' &&
      tokens[i + 2] === tokens[i] &&
      (tokens[i + 3] === '+' || tokens[i + 3] === '*')
    ) {
      out.push(tokens[i], tokens[i + 3] === '+' ? '+=' : '*=');
      i += 4;
      continue;
    }

    out.push(tokens[i]);
    i++;
  }

  return out;
}

export interface CanonicalResult {
  canonical: string[];
  /** Maps original identifier -> canonical placeholder (e.g. 'i' -> '$v0') */
  varToPlaceholder: Map<string, string>;
}

/**
 * Alpha-normalizes non-required local identifiers to `$v0`, `$v1`, ...
 * in order of first appearance, preserving all keywords, builtins,
 * literals, operators, and `requiredIdentifiers`.
 */
export function canonicalizeTokens(
  tokens: string[],
  language: Language,
  requiredIdentifiers: string[] = []
): CanonicalResult {
  const reserved = RESERVED_IDENTIFIERS[language];
  const required = new Set(requiredIdentifiers);
  const varToPlaceholder = new Map<string, string>();
  let nextIdx = 0;

  const canonical = tokens.map((tok) => {
    if (!isIdentifierToken(tok) || reserved.has(tok) || required.has(tok)) {
      return tok;
    }
    let placeholder = varToPlaceholder.get(tok);
    if (!placeholder) {
      placeholder = `$v${nextIdx++}`;
      varToPlaceholder.set(tok, placeholder);
    }
    return placeholder;
  });

  return { canonical, varToPlaceholder };
}
