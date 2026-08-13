"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import { formatMoney } from "@/lib/money";

type InvoiceOption = {
  id: string;
  invoiceNumber: string;
  totalPaise: number;
  project: { id: string; boardName: string };
};

type PaymentCreateFormProps = {
  invoices: InvoiceOption[];
};

const PAYMENT_MODES = [
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "UPI", label: "UPI" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "CASH", label: "Cash" },
];

export function PaymentCreateForm({ invoices }: PaymentCreateFormProps) {
  const router = useRouter();
  const [proformaInvoiceId, setProformaInvoiceId] = useState(invoices[0]?.id ?? "");
  const [usdAmount, setUsdAmount] = useState("");
  const [conversionRate, setConversionRate] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [mode, setMode] = useState("BANK_TRANSFER");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedInvoice = invoices.find((inv) => inv.id === proformaInvoiceId);

  const inrPreviewPaise = useMemo(() => {
    const usd = Number.parseFloat(usdAmount);
    const rate = Number.parseFloat(conversionRate);
    if (!Number.isFinite(usd) || !Number.isFinite(rate)) return null;
    return Math.round(usd * rate * 100);
  }, [usdAmount, conversionRate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proformaInvoiceId,
          usdAmount: Number.parseFloat(usdAmount),
          conversionRate: Number.parseFloat(conversionRate),
          paymentDate,
          referenceNumber,
          mode,
        }),
      });

      const data = (await response.json()) as {
        proformaInvoiceId?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      router.push(`/proforma-invoices/${proformaInvoiceId}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (invoices.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-sm text-zinc-500">
        No outstanding proforma invoices.{" "}
        <a
          href="/proforma-invoices/new"
          className="underline underline-offset-2 hover:text-zinc-900"
        >
          Generate one first
        </a>
        .
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label
          htmlFor="proformaInvoiceId"
          className="block text-sm font-medium text-zinc-800"
        >
          Proforma Invoice
        </label>
        <select
          id="proformaInvoiceId"
          value={proformaInvoiceId}
          onChange={(event) => setProformaInvoiceId(event.target.value)}
          required
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        >
          {invoices.map((invoice) => (
            <option key={invoice.id} value={invoice.id}>
              {invoice.invoiceNumber} · {invoice.project.boardName} —{" "}
              {formatMoney(invoice.totalPaise, "INR")}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="usdAmount" className="block text-sm font-medium text-zinc-800">
            USD Amount Received
          </label>
          <input
            id="usdAmount"
            type="number"
            step="0.01"
            required
            value={usdAmount}
            onChange={(event) => setUsdAmount(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="conversionRate"
            className="block text-sm font-medium text-zinc-800"
          >
            Conversion Rate (USD → INR)
          </label>
          <input
            id="conversionRate"
            type="number"
            step="0.01"
            required
            value={conversionRate}
            onChange={(event) => setConversionRate(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          />
        </div>
      </div>

      {inrPreviewPaise !== null && (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
          INR amount credited (preview):{" "}
          <span className="font-medium text-zinc-900">
            {formatMoney(inrPreviewPaise, "INR")}
          </span>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="paymentDate" className="block text-sm font-medium text-zinc-800">
          Payment Date
        </label>
        <input
          id="paymentDate"
          type="date"
          required
          value={paymentDate}
          onChange={(event) => setPaymentDate(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="referenceNumber"
          className="block text-sm font-medium text-zinc-800"
        >
          Reference / UTR Number
        </label>
        <input
          id="referenceNumber"
          type="text"
          required
          value={referenceNumber}
          onChange={(event) => setReferenceNumber(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="mode" className="block text-sm font-medium text-zinc-800">
          Mode
        </label>
        <select
          id="mode"
          value={mode}
          onChange={(event) => setMode(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        >
          {PAYMENT_MODES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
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
          {submitting ? "Saving…" : "Log payment"}
        </button>
        <a href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          Cancel
        </a>
      </div>
    </form>
  );
}
