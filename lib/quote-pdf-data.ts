import { prisma } from "@/lib/prisma";

export type QuotePdfLineItem = {
  quantity: number;
  rateMinor: number;
  amountMinor: number;
};

export type QuotePdfData = {
  quoteNumber: string;
  date: Date;
  currency: string;
  totalMinor: number;
  customer: {
    name: string;
    code: string;
    gstin: string;
  };
  project: {
    boardName: string;
    code: string;
  };
  lineItems: QuotePdfLineItem[];
};

export async function getQuotePdfData(
  projectId: string,
  quoteId: string,
): Promise<QuotePdfData | null> {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, projectId },
    include: {
      lineItems: {
        select: {
          quantity: true,
          rateMinor: true,
          amountMinor: true,
        },
      },
      project: {
        select: {
          boardName: true,
          code: true,
          customer: {
            select: {
              name: true,
              code: true,
              gstin: true,
            },
          },
        },
      },
    },
  });

  if (!quote) {
    return null;
  }

  return {
    quoteNumber: quote.quoteNumber,
    date: quote.createdAt,
    currency: quote.currency,
    totalMinor: quote.totalPaise,
    customer: quote.project.customer,
    project: {
      boardName: quote.project.boardName,
      code: quote.project.code,
    },
    lineItems: quote.lineItems,
  };
}
