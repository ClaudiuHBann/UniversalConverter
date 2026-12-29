export function FindIndex(
  array: string[],
  item: string,
  icase: boolean = true
): number {
  if (icase) {
    item = item.toLowerCase();
  }

  return array.findIndex(
    (value) => (icase ? value.toLowerCase() : value) === item
  );
}

export function FindItem(
  array: string[],
  item: string,
  icase: boolean = true
): string | null {
  const index = FindIndex(array, item, icase);
  return index === -1 ? null : array[index];
}

export function Contains(
  array: string[],
  item: string,
  icase: boolean = true
): boolean {
  return FindIndex(array, item, icase) !== -1;
}

export const Whitespace = /\s+/g;
export const WhitespaceOrComma = /[\s,]+/g;

export function SplitByAnySpace(str: string): string[] {
  return str.trim().split(Whitespace);
}

export function SplitByAnySpaceAndComma(str: string): string[] {
  return str.trim().split(WhitespaceOrComma);
}

export function JoinLikeInput(
  values: (string | number)[],
  input: string,
  separator: RegExp
): string {
  const trimmed = input.trim();
  const separators = trimmed.match(separator) ?? [];

  // Keep all results if a converter doesn't return one value per input.
  if (values.length !== separators.length + 1) {
    return values.join("\n");
  }

  // The parser trims the input. Keep the outer whitespace and blank rows too.
  return input.replace(trimmed, () =>
    values.map((value, i) => String(value) + (separators[i] ?? "")).join("")
  );
}
