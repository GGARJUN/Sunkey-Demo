"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { formatMoney } from "@/lib/money";

type QuoteOption = {
  id: string;
  quoteNumber: string;
  track: string;
  currency: string;
  totalPaise: number;
  project: { id: string; boardName: string; code: string };
};

type ProformaInvoiceCreateFormProps = {
  quotes: QuoteOption[];
  preselectedQuoteId?: string;
};

export function ProformaInvoiceCreateForm({
  quotes,
  preselectedQuoteId,
}: ProformaInvoiceCreateFormProps) {
  const router = useRouter();
  const initialQuoteId =
    (preselectedQuoteId && quotes.some((q) => q.id === preselectedQuoteId)
      ? preselectedQuoteId
      : quotes[0]?.id) ?? "";
  const [quoteId, setQuoteId] = useState(initialQuoteId);
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedQuote = quotes.find((q) => q.id === quoteId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/proforma-invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quoteId, dueDate }),
      });

      const data = (await response.json()) as { id?: string; error?: string };

      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      if (data.id) {
        router.push(`/proforma-invoices/${data.id}`);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (quotes.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-sm text-zinc-500">
        No quotes yet.{" "}
        <a href="/" className="underline underline-offset-2 hover:text-zinc-900">
          Create a project and generate a quote first
        </a>
        .
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="quoteId" className="block text-sm font-medium text-zinc-800">
          Quote
        </label>
        <select
          id="quoteId"
          value={quoteId}
          onChange={(event) => setQuoteId(event.target.value)}
          required
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        >
          {quotes.map((quote) => (
            <option key={quote.id} value={quote.id}>
              {quote.quoteNumber} ({quote.track}) · {quote.project.boardName} —{" "}
              {formatMoney(quote.totalPaise, quote.currency)}
            </option>
          ))}
        </select>
      </div>

      {selectedQuote && (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
          Project:{" "}
          <span className="font-medium text-zinc-900">
            {selectedQuote.project.boardName}
          </span>
          <span className="mx-2 text-zinc-400">·</span>
          Total:{" "}
          <span className="font-medium text-zinc-900">
            {formatMoney(selectedQuote.totalPaise, selectedQuote.currency)}
          </span>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="dueDate" className="block text-sm font-medium text-zinc-800">
          Due Date
        </label>
        <input
          id="dueDate"
          type="date"
          required
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        />
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Generating…" : "Generate Proforma Invoice"}
        </button>
        <a href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          Cancel
        </a>
      </div>
    </form>
  );
}
