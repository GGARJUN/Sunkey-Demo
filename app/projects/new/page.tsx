import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { PROJECT_TYPES } from "@/lib/project-types";

import { ProjectCreateForm } from "./project-create-form";

export default async function NewProjectPage() {
  const customers = await prisma.customer.findMany({
    orderBy: { name: "asc" },
    select: { id: true, code: true, name: true, gstin: true },
  });

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-10">
      <div className="mb-8">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← Home
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          New project
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Capture board details and customer per SRD §3.1.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <ProjectCreateForm initialCustomers={customers} />
      </div>

      <p className="mt-6 text-xs text-zinc-500">
        Project types:{" "}
        {PROJECT_TYPES.map((type) => type.label).join(", ")}.
      </p>
    </div>
  );
}
