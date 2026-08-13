import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { billingTrackFromProject, getNextQuoteNumber } from "@/lib/quotes";

import { QuoteCreateForm } from "./quote-create-form";

type NewQuotePageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewQuotePage({ params }: NewQuotePageProps) {
  const { id: projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, boardName: true, nreApplicable: true },
  });

  if (!project) {
    notFound();
  }

  const nextQuoteNumber = await getNextQuoteNumber(async () => {
    const latest = await prisma.quote.findFirst({
      where: { quoteNumber: { startsWith: "SKPL-SO-" } },
      orderBy: { quoteNumber: "desc" },
      select: { quoteNumber: true },
    });
    return latest;
  });

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link
          href={`/projects/${projectId}`}
          className="text-sm text-zinc-500 hover:text-zinc-800"
        >
          ← Project
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          Generate quote
        </h1>
        <p className="mt-1 text-sm text-zinc-600">SRD §4.1.1 — sales order quotation.</p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <QuoteCreateForm
          projectId={project.id}
          projectBoardName={project.boardName}
          nextQuoteNumber={nextQuoteNumber}
          track={billingTrackFromProject(project.nreApplicable)}
        />
      </div>
    </div>
  );
}
