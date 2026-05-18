export function splitMultiline(value: string): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function hasTooManyItems(values: string[], maxItems: number): boolean {
  return values.length > maxItems;
}

export function joinLines(values?: string[]): string {
  return values?.join("\n") ?? "";
}
