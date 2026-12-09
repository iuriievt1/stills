import { MEGABYTE } from "@/lib/units";

const NO_BREAK_SPACE = " ";

const integerFormat = new Intl.NumberFormat("en-US");
const megabyteFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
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

export function formatCreditCount(credits: number): string {
  const unit = pluralRules.select(credits) === "one" ? "credit" : "credits";
  return `${formatCredits(credits)} ${unit}`;
}

export function formatMegabytes(bytes: number): string {
  return `${megabyteFormat.format(bytes / MEGABYTE)} MB`;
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
