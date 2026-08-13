import { NextResponse } from "next/server";

import { generateCustomerCode, generateProjectCode } from "@/lib/codes";
import { prisma } from "@/lib/prisma";
import { PROJECT_TYPES, type ProjectType } from "@/lib/project-types";

const PROJECT_TYPE_VALUES = new Set<string>(PROJECT_TYPES.map((t) => t.value));

type CreateProjectBody = {
  boardName?: string;
  customerId?: string;
  newCustomer?: {
    name?: string;
    gstin?: string;
    code?: string;
  };
  projectType?: string;
  boardQuantity?: number;
  nreApplicable?: boolean;
};

export async function POST(request: Request) {
  const body = (await request.json()) as CreateProjectBody;

  const boardName = body.boardName?.trim() ?? "";
  const projectType = body.projectType?.trim() ?? "";
  const boardQuantity = Number(body.boardQuantity);
  const nreApplicable = Boolean(body.nreApplicable);

  if (!boardName) {
    return NextResponse.json({ error: "Board name is required." }, { status: 400 });
  }

  if (!PROJECT_TYPE_VALUES.has(projectType)) {
    return NextResponse.json({ error: "Select a valid project type." }, { status: 400 });
  }

  if (!Number.isInteger(boardQuantity) || boardQuantity < 1) {
    return NextResponse.json(
      { error: "Board quantity must be a whole number of at least 1." },
      { status: 400 },
    );
  }

  let customerId = body.customerId?.trim() ?? "";

  if (!customerId && body.newCustomer) {
    const name = body.newCustomer.name?.trim() ?? "";
    const gstin = body.newCustomer.gstin?.trim().toUpperCase() ?? "";

    if (!name || !gstin || gstin.length !== 15) {
      return NextResponse.json(
        { error: "New customer requires a name and valid 15-character GSTIN." },
        { status: 400 },
      );
    }

    try {
      const customer = await prisma.customer.create({
        data: {
          name,
          gstin,
          code:
            body.newCustomer.code?.trim().toUpperCase() || generateCustomerCode(name),
        },
      });
      customerId = customer.id;
    } catch {
      return NextResponse.json(
        { error: "Could not create customer — code or GSTIN may already exist." },
        { status: 409 },
      );
    }
  }

  if (!customerId) {
    return NextResponse.json({ error: "Select or create a customer." }, { status: 400 });
  }

  const existingCustomer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true },
  });

  if (!existingCustomer) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  try {
    const project = await prisma.project.create({
      data: {
        code: generateProjectCode(),
        boardName,
        projectType: projectType as ProjectType,
        boardQuantity,
        nreApplicable,
        customerId,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: project.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
