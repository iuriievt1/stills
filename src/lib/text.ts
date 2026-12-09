export type TextRange = {
  start: number;
  end: number;
};

const WORD = /[\p{L}\p{N}]+/gu;
const COMBINING_MARK = /\p{M}/gu;
const TRAILING_PUNCTUATION = /[\s.,;:]+$/u;

// Folds case and accents one character at a time, so indexes in the result
// still point into the source text.
function fold(text: string): string {
  return Array.from(text, (char) => {
    const folded = char
      .normalize("NFD")
      .replace(COMBINING_MARK, "")
      .toLowerCase();
    return folded.length === char.length ? folded : char;
  }).join("");
}

export function toWords(text: string): string[] {
  return fold(text).match(WORD) ?? [];
}

export function findPhrase(
  text: string,
  phrase: string,
): TextRange | undefined {
  const words = toWords(phrase);
  if (words.length === 0) return undefined;
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])${words.join("[^\\p{L}\\p{N}]+")}(?![\\p{L}\\p{N}])`,
    "u",
  );
  const match = pattern.exec(fold(text));
  return match
    ? { start: match.index, end: match.index + match[0].length }
    : undefined;
}

export function mentions(text: string, phrase: string): boolean {
  return findPhrase(text, phrase) !== undefined;
}

export function appendPhrase(text: string, phrase: string): string {
  const base = text.replace(TRAILING_PUNCTUATION, "");
  return base ? `${base}, ${phrase}` : phrase;
}
