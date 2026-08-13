import Link from "next/link";

import { prisma } from "@/lib/prisma";

import { PaymentCreateForm } from "./payment-create-form";

export default async function NewPaymentPage() {
  const invoices = await prisma.proformaInvoice.findMany({
    where: { status: { in: ["ISSUED", "PARTIALLY_PAID"] } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      invoiceNumber: true,
      totalPaise: true,
      project: { select: { id: true, boardName: true } },
    },
  });

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← Home
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          Log customer payment
        </h1>
        <p className="mt-1 text-sm text-zinc-600">SRD §7.1 — wire receipt logging.</p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <PaymentCreateForm invoices={invoices} />
      </div>
    </div>
  );
}
