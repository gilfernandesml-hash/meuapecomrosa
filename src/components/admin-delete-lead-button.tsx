"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { deleteLead } from "@/app/admin/(protected)/actions";

function DeleteLeadSubmit() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? (
        <LoaderCircle className="animate-spin" size={15} aria-hidden="true" />
      ) : (
        <Trash2 size={15} aria-hidden="true" />
      )}
      {pending ? "Excluindo..." : "Excluir lead"}
    </button>
  );
}

export function AdminDeleteLeadButton({ leadId, leadName, page }: { leadId: string; leadName: string; page: number }) {
  return (
    <form
      action={deleteLead}
      onSubmit={(event) => {
        if (!window.confirm(`Excluir definitivamente o lead de ${leadName || "contato sem nome"}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={leadId} />
      <input type="hidden" name="page" value={page} />
      <DeleteLeadSubmit />
    </form>
  );
}
