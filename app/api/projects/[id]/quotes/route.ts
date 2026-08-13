import { NextResponse } from "next/server";

import {
  calculateLineAmountMinor,
  majorToMinor,
  SUPPORTED_CURRENCIES,
} from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { billingTrackFromProject, getNextQuoteNumber } from "@/lib/quotes";

const CURRENCY_VALUES = new Set<string>(SUPPORTED_CURRENCIES.map((item) => item.value));

type CreateQuoteBody = {
  leadTime?: string;
  paymentTerms?: string;
  destination?: string;
  currency?: string;
  quantity?: number;
  rate?: string;
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id: projectId } = await context.params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, boardName: true, nreApplicable: true },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const nextQuoteNumber = await getNextQuoteNumber(async () => {
    const latest = await prisma.quote.findFirst({
      where: { quoteNumber: { startsWith: "SKPL-SO-" } },
      orderBy: { quoteNumber: "desc" },
      select: { quoteNumber: true },
    });
    return latest;
  });

  return NextResponse.json({
    nextQuoteNumber,
    track: billingTrackFromProject(project.nreApplicable),
    project: {
      id: project.id,
      boardName: project.boardName,
    },
  });
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params;
  const body = (await request.json()) as CreateQuoteBody;

  const leadTime = body.leadTime?.trim() ?? "";
  const paymentTerms = body.paymentTerms?.trim() ?? "";
  const destination = body.destination?.trim() ?? "";
  const currency = body.currency?.trim().toUpperCase() ?? "USD";
  const quantity = Number(body.quantity);
  const rateMinor = majorToMinor(body.rate ?? "", currency);

  if (!leadTime) {
    return NextResponse.json({ error: "Lead time is required." }, { status: 400 });
  }

  if (!paymentTerms) {
    return NextResponse.json({ error: "Payment terms are required." }, { status: 400 });
  }

  if (!destination) {
    return NextResponse.json({ error: "Destination is required." }, { status: 400 });
  }

  if (!CURRENCY_VALUES.has(currency)) {
    return NextResponse.json({ error: "Select a supported currency." }, { status: 400 });
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json(
      { error: "Quantity must be a whole number of at least 1." },
      { status: 400 },
    );
  }

  if (rateMinor === null || rateMinor < 0) {
    return NextResponse.json({ error: "Enter a valid rate." }, { status: 400 });
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, nreApplicable: true },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const amountMinor = calculateLineAmountMinor(quantity, rateMinor);
  const track = billingTrackFromProject(project.nreApplicable);

  try {
    const quote = await prisma.$transaction(async (tx) => {
      const quoteNumber = await getNextQuoteNumber(async () => {
        const latest = await tx.quote.findFirst({
          where: { quoteNumber: { startsWith: "SKPL-SO-" } },
          orderBy: { quoteNumber: "desc" },
          select: { quoteNumber: true },
        });
        return latest;
      });

      return tx.quote.create({
        data: {
          quoteNumber,
          track,
          leadTime,
          paymentTerms,
          destination,
          currency,
          subtotalPaise: amountMinor,
          taxPaise: 0,
          totalPaise: amountMinor,
          projectId,
          lineItems: {
            create: {
              quantity,
              rateMinor,
              amountMinor,
            },
          },
        },
        select: { id: true, quoteNumber: true },
      });
    });

    return NextResponse.json(quote, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create quote." }, { status: 500 });
  }
}
