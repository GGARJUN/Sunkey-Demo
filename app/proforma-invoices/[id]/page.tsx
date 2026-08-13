import Link from "next/link";
import { notFound } from "next/navigation";

import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type ProformaInvoiceDetailPageProps = {
  params: Promise<{ id: string }>;
};

function statusBadgeClass(status: string): string {
  if (status === "PAID") return "bg-emerald-50 text-emerald-700";
  if (status === "PARTIALLY_PAID") return "bg-amber-50 text-amber-700";
  return "bg-zinc-100 text-zinc-700";
}

export default async function ProformaInvoiceDetailPage({
  params,
}: ProformaInvoiceDetailPageProps) {
  const { id } = await params;

  const invoice = await prisma.proformaInvoice.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, boardName: true } },
      quote: { select: { id: true, quoteNumber: true } },
      payments: { orderBy: { paymentDate: "desc" } },
    },
  });

  if (!invoice) {
    notFound();
  }

  const totalPaidPaise = invoice.payments.reduce((sum, p) => sum + p.amountPaise, 0);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link
          href={`/projects/${invoice.project.id}`}
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Project
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
            {invoice.invoiceNumber}
          </h1>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
            {invoice.track}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(
              invoice.status,
            )}`}
          >
            {invoice.status.replace("_", " ")}
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-600">
          {invoice.project.boardName}
          <span className="mx-2 text-zinc-300">·</span>
          Quote {invoice.quote.quoteNumber}
        </p>
        <div className="mt-4">
          <Link
            href="/payments/new"
            className="inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
          >
            Log payment
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Invoice total
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-950">
            {formatMoney(invoice.totalPaise, "INR")}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Paid so far
          </p>
          <p className="mt-1 text-lg font-semibold text-emerald-700">
            {formatMoney(totalPaidPaise, "INR")}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Due date
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-950">
            {invoice.dueDate.toLocaleDateString()}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-900">Payments</h2>
        </div>
        {invoice.payments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-sm text-zinc-500">
            No payments logged yet against this invoice.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">USD</th>
                  <th className="px-4 py-3 font-medium">Rate</th>
                  <th className="px-4 py-3 font-medium">INR credited</th>
                  <th className="px-4 py-3 font-medium">Reference</th>
                </tr>
              </thead>
              <tbody>
                {invoice.payments.map((payment) => (
                  <tr key={payment.id} className="border-t border-zinc-200">
                    <td className="px-4 py-3 text-zinc-900">
                      {payment.paymentDate.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-zinc-900">
                      ${(payment.usdAmountCents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-zinc-900">{payment.conversionRate}</td>
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {formatMoney(payment.amountPaise, "INR")}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">{payment.referenceNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
