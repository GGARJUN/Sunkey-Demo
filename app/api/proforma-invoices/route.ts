import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/proforma-invoices — list all
export async function GET() {
  const invoices = await prisma.proformaInvoice.findMany({
    include: { quote: true, project: true, payments: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(invoices);
}

// POST /api/proforma-invoices — create new, linked to a Quote
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { quoteId, dueDate, taxPaise } = body;

  const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
  if (!quote) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }

  // Generate PI number: PI-YYYYNNNN (SRD 15.1 format: PI-XXXXXXXX)
  const year = new Date().getFullYear();
  const count = await prisma.proformaInvoice.count();
  const invoiceNumber = `PI-${year}${String(count + 1).padStart(4, "0")}`;

  const subtotalPaise = quote.subtotalPaise;
  const tax = taxPaise ?? quote.taxPaise;
  const totalPaise = subtotalPaise + tax;

  const invoice = await prisma.proformaInvoice.create({
    data: {
      invoiceNumber,
      track: quote.track,
      status: "ISSUED",
      subtotalPaise,
      taxPaise: tax,
      totalPaise,
      issuedAt: new Date(),
      dueDate: new Date(dueDate),
      quoteId: quote.id,
      projectId: quote.projectId,
    },
  });

  return NextResponse.json(invoice, { status: 201 });
}