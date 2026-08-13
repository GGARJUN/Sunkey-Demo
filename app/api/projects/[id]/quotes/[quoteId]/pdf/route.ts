import { NextResponse } from "next/server";

import { getQuotePdfData } from "@/lib/quote-pdf-data";
import { renderQuotePdfBuffer } from "@/lib/quote-pdf-document";

type RouteContext = {
  params: Promise<{ id: string; quoteId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id: projectId, quoteId } = await context.params;

  const quote = await getQuotePdfData(projectId, quoteId);

  if (!quote) {
    return NextResponse.json({ error: "Quote not found." }, { status: 404 });
  }

  const buffer = await renderQuotePdfBuffer(quote);
  const filename = `${quote.quoteNumber}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
