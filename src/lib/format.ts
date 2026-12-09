import { MEGABYTE } from "@/lib/units";

const NO_BREAK_SPACE = " ";
const SECONDS_PER_MINUTE = 60;

const integerFormat = new Intl.NumberFormat("en-US");
const decimalFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});
const ratioFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});
const pluralRules = new Intl.PluralRules("en-US");
// en-GB lists alternatives without a serial comma: "JPG, PNG or HEIC".
const alternativesFormat = new Intl.ListFormat("en-GB", {
  type: "disjunction",
});

export function formatCredits(credits: number): string {
  return integerFormat
    .formatToParts(credits)
    .map((part) => (part.type === "group" ? NO_BREAK_SPACE : part.value))
    .join("");
}

export function creditUnit(credits: number): string {
  return pluralRules.select(credits) === "one" ? "credit" : "credits";
}

export function formatCreditCount(credits: number): string {
  return `${formatCredits(credits)} ${creditUnit(credits)}`;
}

export function formatMegabytes(bytes: number): string {
  return `${decimalFormat.format(bytes / MEGABYTE)} MB`;
}

export function formatAlternatives(items: readonly string[]): string {
  return alternativesFormat.format(items);
}

export function formatInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

export function formatFactor(factor: number): string {
  return `${decimalFormat.format(factor)}×`;
}

export function formatSeconds(seconds: number): string {
  return seconds < SECONDS_PER_MINUTE
    ? `${seconds}${NO_BREAK_SPACE}s`
    : `${decimalFormat.format(seconds / SECONDS_PER_MINUTE)}${NO_BREAK_SPACE}min`;
}

export function formatDimensions(width: number, height: number): string {
  return `${width} × ${height}`;
}

const COMMON_RATIOS: readonly (readonly [number, number])[] = [
  [1, 1],
  [5, 4],
  [4, 3],
  [3, 2],
  [16, 10],
  [16, 9],
  [2, 1],
  [21, 9],
];
const RATIO_TOLERANCE = 0.02;

// Names a photo's shape by the nearest common ratio, "4:3" or "9:16".
export function formatAspectRatio(width: number, height: number): string {
  const isLandscape = width >= height;
  const ratio = isLandscape ? width / height : height / width;
  const [long, short] = COMMON_RATIOS.reduce((best, candidate) =>
    Math.abs(candidate[0] / candidate[1] - ratio) <
    Math.abs(best[0] / best[1] - ratio)
      ? candidate
      : best,
  );
  if (Math.abs(long / short - ratio) / ratio > RATIO_TOLERANCE) {
    return `${ratioFormat.format(width / height)}:1`;
  }
  return isLandscape ? `${long}:${short}` : `${short}:${long}`;
}
