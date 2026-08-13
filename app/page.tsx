import Link from "next/link";

import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      customer: { select: { name: true, code: true } },
    },
  });

  const [openInvoiceCount, recentPayments] = await Promise.all([
    prisma.proformaInvoice.count({
      where: { status: { in: ["ISSUED", "PARTIALLY_PAID"] } },
    }),
    prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { proformaInvoice: { select: { invoiceNumber: true } } },
    }),
  ]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
        Sunkey Demo ERP
      </h1>
      <p className="mt-2 max-w-xl text-zinc-600">
        Simplified project-to-billing workflow for the Sunkey demo.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/projects/new"
          className="inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
        >
          Create project
        </Link>
        <Link
          href="/proforma-invoices/new"
          className="inline-flex rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50"
        >
          Generate Proforma Invoice
        </Link>
        <Link
          href="/payments/new"
          className="inline-flex rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50"
        >
          Log payment
        </Link>
      </div>

      {openInvoiceCount > 0 && (
        <p className="mt-4 text-sm text-amber-700">
          {openInvoiceCount} proforma invoice{openInvoiceCount === 1 ? "" : "s"} awaiting
          payment.
        </p>
      )}

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-900">Recent projects</h2>
        </div>
        {projects.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-sm text-zinc-500">
            No projects yet. Create your first one to get started.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-zinc-50"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-900">
                      {project.boardName}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {project.customer.name} ({project.customer.code}) · {project.code}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    {project.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {recentPayments.length > 0 && (
        <section className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-900">Recent payments</h2>
          </div>
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            {recentPayments.map((payment) => (
              <li key={payment.id}>
                <Link
                  href={`/proforma-invoices/${payment.proformaInvoiceId}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-zinc-50"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-900">
                      {payment.proformaInvoice.invoiceNumber}
                    </p>
                    <p className="text-xs text-zinc-500">{payment.referenceNumber}</p>
                  </div>
                  <p className="text-sm font-medium text-zinc-900">
                    {formatMoney(payment.amountPaise, "INR")}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
