import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// GET /api/quotes — flat list of all quotes across all projects.
// Used by the Proforma Invoice creation form's quote picker.
export async function GET() {
  const quotes = await prisma.quote.findMany({
    include: {
      project: {
        select: { id: true, boardName: true, code: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(quotes);
}
