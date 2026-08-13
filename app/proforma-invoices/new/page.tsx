import Link from "next/link";

import { prisma } from "@/lib/prisma";

import { ProformaInvoiceCreateForm } from "./proforma-invoice-create-form";

type NewProformaInvoicePageProps = {
  searchParams: Promise<{ quoteId?: string }>;
};

export default async function NewProformaInvoicePage({
  searchParams,
}: NewProformaInvoicePageProps) {
  const { quoteId } = await searchParams;

  const quotes = await prisma.quote.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      quoteNumber: true,
      track: true,
      currency: true,
      totalPaise: true,
      project: { select: { id: true, boardName: true, code: true } },
    },
  });

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← Home
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          Generate Proforma Invoice
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          SRD §4.2.1 — issued after customer PO receipt.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <ProformaInvoiceCreateForm quotes={quotes} preselectedQuoteId={quoteId} />
      </div>
    </div>
  );
}
