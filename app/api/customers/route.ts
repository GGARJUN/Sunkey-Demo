import { NextResponse } from "next/server";

import { generateCustomerCode } from "@/lib/codes";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const customers = await prisma.customer.findMany({
    orderBy: { name: "asc" },
    select: { id: true, code: true, name: true, gstin: true },
  });

  return NextResponse.json(customers);
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const gstin = typeof body.gstin === "string" ? body.gstin.trim().toUpperCase() : "";
  const code =
    typeof body.code === "string" && body.code.trim()
      ? body.code.trim().toUpperCase()
      : generateCustomerCode(name);

  if (!name) {
    return NextResponse.json({ error: "Customer name is required." }, { status: 400 });
  }

  if (!gstin || gstin.length !== 15) {
    return NextResponse.json(
      { error: "A valid 15-character GSTIN is required." },
      { status: 400 },
    );
  }

  try {
    const customer = await prisma.customer.create({
      data: { code, name, gstin },
      select: { id: true, code: true, name: true, gstin: true },
    });

    return NextResponse.json(customer, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Customer code or GSTIN already exists." },
      { status: 409 },
    );
  }
}
