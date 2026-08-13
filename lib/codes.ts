export function generateProjectCode(): string {
  const suffix = Date.now().toString(36).toUpperCase();
  return `PRJ-${suffix}`;
}

export function generateCustomerCode(name: string): string {
  const slug = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 12);
  const suffix = Date.now().toString(36).toUpperCase().slice(-4);
  return `${slug || "CUST"}-${suffix}`;
}
