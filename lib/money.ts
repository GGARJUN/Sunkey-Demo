export const SUPPORTED_CURRENCIES = [
  { value: "USD", label: "USD — US Dollar", decimals: 2 },
  { value: "INR", label: "INR — Indian Rupee", decimals: 2 },
] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number]["value"];

export function getCurrencyDecimals(currency: string): number {
  return SUPPORTED_CURRENCIES.find((item) => item.value === currency)?.decimals ?? 2;
}

/** Convert a major-unit decimal string (e.g. "10.50") to minor units (cents/paise). */
export function majorToMinor(value: string, currency: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const decimals = getCurrencyDecimals(currency);
  const pattern = decimals === 0 ? /^\d+$/ : new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`);
  if (!pattern.test(trimmed)) {
    return null;
  }

  const [whole, fraction = ""] = trimmed.split(".");
  const paddedFraction = fraction.padEnd(decimals, "0").slice(0, decimals);
  return Number.parseInt(whole, 10) * 10 ** decimals + Number.parseInt(paddedFraction || "0", 10);
}

export function minorToMajor(minor: number, currency: string): string {
  const decimals = getCurrencyDecimals(currency);
  const factor = 10 ** decimals;
  const major = minor / factor;
  return major.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatMoney(minor: number, currency: string): string {
  return `${currency} ${minorToMajor(minor, currency)}`;
}

export function calculateLineAmountMinor(quantity: number, rateMinor: number): number {
  return quantity * rateMinor;
}
