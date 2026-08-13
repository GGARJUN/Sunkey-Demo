"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import {
  calculateLineAmountMinor,
  majorToMinor,
  minorToMajor,
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from "@/lib/money";

type QuoteCreateFormProps = {
  projectId: string;
  projectBoardName: string;
  nextQuoteNumber: string;
  track: "PRD" | "NRE";
};

export function QuoteCreateForm({
  projectId,
  projectBoardName,
  nextQuoteNumber,
  track,
}: QuoteCreateFormProps) {
  const router = useRouter();
  const [leadTime, setLeadTime] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [destination, setDestination] = useState("");
  const [currency, setCurrency] = useState<SupportedCurrency>("USD");
  const [quantity, setQuantity] = useState("1");
  const [rate, setRate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const amountMinor = useMemo(() => {
    const parsedQuantity = Number(quantity);
    const parsedRate = majorToMinor(rate, currency);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1 || parsedRate === null) {
      return null;
    }

    return calculateLineAmountMinor(parsedQuantity, parsedRate);
  }, [currency, quantity, rate]);

  const amountDisplay =
    amountMinor === null ? "—" : `${currency} ${minorToMajor(amountMinor, currency)}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`/api/projects/${projectId}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadTime,
          paymentTerms,
          destination,
          currency,
          quantity: Number(quantity),
          rate,
        }),
      });

      const data = (await response.json()) as { id?: string; error?: string };

      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      if (data.id) {
        router.push(`/projects/${projectId}/quotes/${data.id}`);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
        Project: <span className="font-medium text-zinc-900">{projectBoardName}</span>
        <span className="mx-2 text-zinc-400">·</span>
        Track: <span className="font-medium text-zinc-900">{track}</span>
      </div>

      <div className="space-y-2">
        <label htmlFor="quoteNumber" className="block text-sm font-medium text-zinc-800">
          Quote Number
        </label>
        <input
          id="quoteNumber"
          type="text"
          readOnly
          value={nextQuoteNumber}
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700"
        />
        <p className="text-xs text-zinc-500">Auto-generated sequentially on save.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="leadTime" className="block text-sm font-medium text-zinc-800">
            Lead Time
          </label>
          <input
            id="leadTime"
            type="text"
            required
            value={leadTime}
            onChange={(event) => setLeadTime(event.target.value)}
            placeholder="e.g. 4 weeks ARO"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="currency" className="block text-sm font-medium text-zinc-800">
            Currency
          </label>
          <select
            id="currency"
            required
            value={currency}
            onChange={(event) => setCurrency(event.target.value as SupportedCurrency)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          >
            {SUPPORTED_CURRENCIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="paymentTerms" className="block text-sm font-medium text-zinc-800">
            Payment Terms
          </label>
          <input
            id="paymentTerms"
            type="text"
            required
            value={paymentTerms}
            onChange={(event) => setPaymentTerms(event.target.value)}
            placeholder="e.g. 50% advance, 50% before dispatch"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="destination" className="block text-sm font-medium text-zinc-800">
            Destination
          </label>
          <input
            id="destination"
            type="text"
            required
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="e.g. Mumbai, India"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200">
        <div className="border-b border-zinc-200 px-4 py-3">
          <h2 className="text-sm font-medium text-zinc-900">Line item</h2>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="quantity" className="block text-sm font-medium text-zinc-800">
              Quantity
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              step={1}
              required
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="rate" className="block text-sm font-medium text-zinc-800">
              Rate
            </label>
            <div className="flex rounded-lg border border-zinc-300 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-200">
              <span className="flex items-center border-r border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-600">
                {currency}
              </span>
              <input
                id="rate"
                type="text"
                inputMode="decimal"
                required
                value={rate}
                onChange={(event) => setRate(event.target.value)}
                placeholder="0.00"
                className="w-full rounded-r-lg px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="amount" className="block text-sm font-medium text-zinc-800">
              Amount
            </label>
            <input
              id="amount"
              type="text"
              readOnly
              value={amountDisplay}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700"
            />
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting || amountMinor === null}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving…" : "Generate quote"}
        </button>
        <a
          href={`/projects/${projectId}`}
          className="text-sm text-zinc-600 hover:text-zinc-900"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}
