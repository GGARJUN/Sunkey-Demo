import Link from "next/link";
import { notFound } from "next/navigation";

import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { PROJECT_TYPES } from "@/lib/project-types";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
};

function projectTypeLabel(value: string): string {
  return PROJECT_TYPES.find((type) => type.value === value)?.label ?? value;
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      customer: {
        select: { id: true, code: true, name: true, gstin: true },
      },
      quotes: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          quoteNumber: true,
          track: true,
          status: true,
          currency: true,
          totalPaise: true,
          createdAt: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link
          href="/projects/new"
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← New project
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
            {project.boardName}
          </h1>
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
            {project.code}
          </span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            {project.status}
          </span>
        </div>
        <div className="mt-4">
          <Link
            href={`/projects/${project.id}/quotes/new`}
            className="inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
          >
            Generate quote
          </Link>
        </div>
      </div>

      <dl className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Board name
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">{project.boardName}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Project type
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">
            {projectTypeLabel(project.projectType)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Board quantity
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">{project.boardQuantity}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            NRE applicable
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">
            {project.nreApplicable ? "Yes" : "No"}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Customer
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">
            {project.customer.name}{" "}
            <span className="text-zinc-500">({project.customer.code})</span>
          </dd>
          <dd className="mt-0.5 text-xs text-zinc-500">GSTIN {project.customer.gstin}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Created
          </dt>
          <dd className="mt-1 text-sm text-zinc-900">
            {project.createdAt.toLocaleString()}
          </dd>
        </div>
      </dl>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-900">Quotes</h2>
        </div>
        {project.quotes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-sm text-zinc-500">
            No quotes yet. Generate the first quote for this project.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            {project.quotes.map((quote) => (
              <li key={quote.id}>
                <Link
                  href={`/projects/${project.id}/quotes/${quote.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-zinc-50"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-900">{quote.quoteNumber}</p>
                    <p className="text-xs text-zinc-500">
                      {quote.track} · {quote.status}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-zinc-900">
                    {formatMoney(quote.totalPaise, quote.currency)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
