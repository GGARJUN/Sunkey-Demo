const QUOTE_NUMBER_PREFIX = "SKPL-SO-";

export function formatQuoteNumber(sequence: number): string {
  return `${QUOTE_NUMBER_PREFIX}${String(sequence).padStart(4, "0")}`;
}

export function parseQuoteSequence(quoteNumber: string): number | null {
  const match = quoteNumber.match(/^SKPL-SO-(\d+)$/);
  if (!match) {
    return null;
  }

  return Number.parseInt(match[1], 10);
}

export async function getNextQuoteNumber(
  findLatest: () => Promise<{ quoteNumber: string } | null>,
): Promise<string> {
  const latest = await findLatest();
  const latestSequence = latest ? parseQuoteSequence(latest.quoteNumber) : null;
  const nextSequence = latestSequence ? latestSequence + 1 : 1;
  return formatQuoteNumber(nextSequence);
}

export function billingTrackFromProject(nreApplicable: boolean): "PRD" | "NRE" {
  return nreApplicable ? "NRE" : "PRD";
}
