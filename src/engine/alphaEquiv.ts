import type { Language } from '../types/puzzle';
import { tokenizeCodeInput } from './tokenizer';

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
 * Expands `x++` -> `x += 1` and `x = x + expr` -> `x += expr` (and `*`)
 * on a single line's token array so equivalent accumulator forms match.
 */
export function normalizeSemanticTokens(tokens: string[]): string[] {
  // x++ -> x += 1
  if (tokens.length >= 2 && tokens[tokens.length - 1] === '++' && isIdentifierToken(tokens[tokens.length - 2])) {
    const out = tokens.slice(0, -1);
    out.push('+=', '1');
    return out;
  }
  // x++; -> x += 1;
  if (
    tokens.length >= 3 &&
    tokens[tokens.length - 1] === ';' &&
    tokens[tokens.length - 2] === '++' &&
    isIdentifierToken(tokens[tokens.length - 3])
  ) {
    const out = tokens.slice(0, -2);
    out.push('+=', '1', ';');
    return out;
  }

  // `x = x + ...` -> `x += ...` or `x = x * ...` -> `x *= ...`
  if (
    tokens.length >= 5 &&
    isIdentifierToken(tokens[0]) &&
    tokens[1] === '=' &&
    tokens[2] === tokens[0] &&
    (tokens[3] === '+' || tokens[3] === '*')
  ) {
    const op = tokens[3] === '+' ? '+=' : '*=';
    return [tokens[0], op, ...tokens.slice(4)];
  }

  return tokens;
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

/**
 * Safe behavioral execution check for JavaScript snippets.
 * Returns true if the snippet runs without error, satisfies requiredIdentifiers,
 * and logs the exact `expectedOutput`.
 */
export function checkJavaScriptBehavior(
  contextCode: string | undefined,
  playerCode: string,
  expectedOutput: string,
  requiredIdentifiers: string[] = []
): boolean {
  const playerTokens = new Set(tokenizeCodeInput(playerCode));
  for (const req of requiredIdentifiers) {
    if (!playerTokens.has(req)) return false;
  }

  const logs: string[] = [];
  const fakeConsole = {
    log: (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    },
  };

  // Add a simple loop guard to prevent accidental infinite loops
  const combined = `${contextCode ?? ''}\n${playerCode}`;
  const guarded = combined.replace(
    /\b(for|while)\s*\([^)]*\)\s*\{/g,
    (match) => `${match} if (++__steps > 5000) throw new Error("Loop limit");`
  );

  try {
    const fn = new Function(
      'console',
      `"use strict"; let __steps = 0;\n${guarded}`
    );
    fn(fakeConsole);
    return logs.join('\n').trim() === expectedOutput.trim();
  } catch {
    return false;
  }
}
