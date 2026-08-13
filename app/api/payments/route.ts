import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/payments — list all
export async function GET() {
  const payments = await prisma.payment.findMany({
    include: { proformaInvoice: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(payments);
}

// POST /api/payments — log payment against a Proforma Invoice
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    proformaInvoiceId,
    usdAmount,       // e.g. 2260.50 (dollars, as entered by user)
    conversionRate,  // e.g. 83.25 (INR per USD on payment date)
    paymentDate,
    referenceNumber,
    mode,
  } = body;

  const invoice = await prisma.proformaInvoice.findUnique({
    where: { id: proformaInvoiceId },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Proforma Invoice not found" }, { status: 404 });
  }

  const usdAmountCents = Math.round(usdAmount * 100);
  const inrAmountPaise = Math.round(usdAmount * conversionRate * 100);

  const payment = await prisma.payment.create({
    data: {
      usdAmountCents,
      conversionRate,
      amountPaise: inrAmountPaise,
      paymentDate: new Date(paymentDate),
      referenceNumber,
      mode,
      proformaInvoiceId,
    },
  });

  // Update PI status based on total payments received so far
  const allPayments = await prisma.payment.findMany({
    where: { proformaInvoiceId },
  });
  const totalPaid = allPayments.reduce((sum, p) => sum + p.amountPaise, 0);

  let newStatus = invoice.status;
  if (totalPaid >= invoice.totalPaise) {
    newStatus = "PAID";
  } else if (totalPaid > 0) {
    newStatus = "PARTIALLY_PAID";
  }

  await prisma.proformaInvoice.update({
    where: { id: proformaInvoiceId },
    data: { status: newStatus },
  });

  return NextResponse.json(payment, { status: 201 });
}