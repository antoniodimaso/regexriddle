export function splitMultiline(value: string, maxItems = 10): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

export function joinLines(values?: string[]): string {
  return values?.join("\n") ?? "";
}
