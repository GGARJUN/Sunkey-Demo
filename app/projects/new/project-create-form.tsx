"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { PROJECT_TYPES, type ProjectType } from "@/lib/project-types";

type CustomerOption = {
  id: string;
  code: string;
  name: string;
  gstin: string;
};

type ProjectCreateFormProps = {
  initialCustomers: CustomerOption[];
};

const NEW_CUSTOMER_VALUE = "__new__";

export function ProjectCreateForm({ initialCustomers }: ProjectCreateFormProps) {
  const router = useRouter();
  const [customers, setCustomers] = useState(initialCustomers);
  const [customerId, setCustomerId] = useState(
    initialCustomers[0]?.id ?? NEW_CUSTOMER_VALUE,
  );
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerGstin, setNewCustomerGstin] = useState("");
  const [boardName, setBoardName] = useState("");
  const [projectType, setProjectType] = useState<ProjectType>(PROJECT_TYPES[0].value);
  const [boardQuantity, setBoardQuantity] = useState("1");
  const [nreApplicable, setNreApplicable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const creatingCustomer = customerId === NEW_CUSTOMER_VALUE;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload: Record<string, unknown> = {
      boardName,
      projectType,
      boardQuantity: Number(boardQuantity),
      nreApplicable,
    };

    if (creatingCustomer) {
      payload.newCustomer = {
        name: newCustomerName,
        gstin: newCustomerGstin,
      };
    } else {
      payload.customerId = customerId;
    }

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { id?: string; error?: string };

      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      if (data.id) {
        router.push(`/projects/${data.id}`);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateCustomerOnly() {
    setError(null);

    if (!newCustomerName.trim() || newCustomerGstin.trim().length !== 15) {
      setError("Enter customer name and a 15-character GSTIN.");
      return;
    }

    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCustomerName,
          gstin: newCustomerGstin,
        }),
      });

      const data = (await response.json()) as CustomerOption & { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Could not create customer.");
        return;
      }

      setCustomers((current) =>
        [...current, data].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setCustomerId(data.id);
      setNewCustomerName("");
      setNewCustomerGstin("");
    } catch {
      setError("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="boardName" className="block text-sm font-medium text-zinc-800">
          Board Name
        </label>
        <input
          id="boardName"
          name="boardName"
          type="text"
          required
          value={boardName}
          onChange={(event) => setBoardName(event.target.value)}
          placeholder="e.g. Main Controller Rev A"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="customerId" className="block text-sm font-medium text-zinc-800">
          Customer
        </label>
        <select
          id="customerId"
          name="customerId"
          value={customerId}
          onChange={(event) => setCustomerId(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
        >
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} ({customer.code})
            </option>
          ))}
          <option value={NEW_CUSTOMER_VALUE}>+ Create new customer</option>
        </select>
      </div>

      {creatingCustomer && (
        <div className="space-y-4 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4">
          <p className="text-sm font-medium text-zinc-700">New customer</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="newCustomerName" className="block text-sm text-zinc-700">
                Customer name
              </label>
              <input
                id="newCustomerName"
                type="text"
                value={newCustomerName}
                onChange={(event) => setNewCustomerName(event.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="newCustomerGstin" className="block text-sm text-zinc-700">
                GSTIN
              </label>
              <input
                id="newCustomerGstin"
                type="text"
                maxLength={15}
                value={newCustomerGstin}
                onChange={(event) => setNewCustomerGstin(event.target.value.toUpperCase())}
                placeholder="15-character GSTIN"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm uppercase outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleCreateCustomerOnly}
            className="text-sm font-medium text-zinc-700 underline underline-offset-2 hover:text-zinc-950"
          >
            Save customer and select
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="projectType" className="block text-sm font-medium text-zinc-800">
            Project Type
          </label>
          <select
            id="projectType"
            name="projectType"
            required
            value={projectType}
            onChange={(event) => setProjectType(event.target.value as ProjectType)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="boardQuantity" className="block text-sm font-medium text-zinc-800">
            Board Quantity
          </label>
          <input
            id="boardQuantity"
            name="boardQuantity"
            type="number"
            min={1}
            step={1}
            required
            value={boardQuantity}
            onChange={(event) => setBoardQuantity(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-zinc-800">NRE Applicable</p>
          <p className="text-sm text-zinc-500">
            Enable when non-recurring engineering charges apply to this project.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={nreApplicable}
          onClick={() => setNreApplicable((current) => !current)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            nreApplicable ? "bg-zinc-900" : "bg-zinc-300"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
              nreApplicable ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
        <input type="hidden" name="nreApplicable" value={nreApplicable ? "true" : "false"} />
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Creating…" : "Create project"}
        </button>
        <a href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          Cancel
        </a>
      </div>
    </form>
  );
}
