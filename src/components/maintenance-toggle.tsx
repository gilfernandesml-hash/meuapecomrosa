"use client";

import { LoaderCircle, Power } from "lucide-react";
import { useFormStatus } from "react-dom";

export function MaintenanceToggle({ enabled }: { enabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      role="switch"
      aria-checked={enabled}
      disabled={pending}
      className={`group mt-7 flex w-full items-center justify-between gap-5 rounded-2xl border p-4 text-left transition disabled:cursor-wait disabled:opacity-70 ${
        enabled
          ? "border-amber-300 bg-amber-50 hover:bg-amber-100"
          : "border-emerald-200 bg-emerald-50 hover:bg-emerald-100"
      }`}
    >
      <span className="flex items-center gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            enabled ? "bg-amber-500 text-white" : "bg-emerald-600 text-white"
          }`}
        >
          {pending ? (
            <LoaderCircle className="animate-spin" size={19} aria-hidden="true" />
          ) : (
            <Power size={19} aria-hidden="true" />
          )}
        </span>
        <span className="grid gap-1">
          <strong className="text-sm text-petroleo">
            {pending
              ? "Atualizando o site..."
              : enabled
                ? "Desligar manutenção"
                : "Ligar manutenção"}
          </strong>
          <small className="text-xs font-medium text-grafite/55">
            {enabled
              ? "Liberar novamente todas as páginas públicas"
              : "Exibir a página de manutenção aos visitantes"}
          </small>
        </span>
      </span>

      <span
        aria-hidden="true"
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
          enabled ? "bg-amber-500" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 size-6 rounded-full bg-white shadow-md transition-transform ${
            enabled ? "translate-x-7" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}
