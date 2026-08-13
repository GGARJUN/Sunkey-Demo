import Link from "next/link";
import { notFound } from "next/navigation";

import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type QuoteDetailPageProps = {
  params: Promise<{ id: string; quoteId: string }>;
};

export default async function QuoteDetailPage({ params }: QuoteDetailPageProps) {
  const { id: projectId, quoteId } = await params;

  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, projectId },
    include: {
      project: {
        select: { id: true, boardName: true, code: true },
      },
      lineItems: true,
    },
  });

  if (!quote) {
    notFound();
  }

  const lineItem = quote.lineItems[0];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link
          href={`/projects/${projectId}`}
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Project
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
            {quote.quoteNumber}
          </h1>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
            {quote.track}
          </span>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
            {quote.status}
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-600">{quote.project.boardName}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={`/api/projects/${projectId}/quotes/${quoteId}/pdf`}
            className="inline-flex rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50"
          >
            Download Quote PDF
          </a>
          <Link
            href={`/proforma-invoices/new?quoteId=${quoteId}`}
            className="inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
          >
            Generate Proforma Invoice
          </Link>
        </div>
      </div>

      <dl className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Lead time
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">{quote.leadTime}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Payment terms
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">{quote.paymentTerms}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Destination
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">{quote.destination}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Currency
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">{quote.currency}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Total
          </dt>
          <dd className="mt-1 text-lg font-semibold text-zinc-900">
            {formatMoney(quote.totalPaise, quote.currency)}
          </dd>
        </div>
      </dl>

      {lineItem && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-4 py-3">
            <h2 className="text-sm font-medium text-zinc-900">Line item</h2>
          </div>
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Quantity</th>
                <th className="px-4 py-3 font-medium">Rate</th>
                <th className="px-4 py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-zinc-200">
                <td className="px-4 py-3 text-zinc-900">{lineItem.quantity}</td>
                <td className="px-4 py-3 text-zinc-900">
                  {formatMoney(lineItem.rateMinor, quote.currency)}
                </td>
                <td className="px-4 py-3 font-medium text-zinc-900">
                  {formatMoney(lineItem.amountMinor, quote.currency)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
