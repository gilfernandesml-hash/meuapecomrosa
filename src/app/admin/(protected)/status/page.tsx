import { CheckCircle2, Eye, ShieldCheck, TriangleAlert } from "lucide-react";
import { MaintenanceToggle } from "@/components/maintenance-toggle";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toggleMaintenanceMode } from "../actions";

type StatusSearchParams = Promise<{ salvo?: string; erro?: string }>;

export default async function StatusPage({ searchParams }: { searchParams: StatusSearchParams }) {
  const feedback = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("maintenance_mode,maintenance_message")
    .eq("id", 1)
    .maybeSingle();
  const maintenance = Boolean(data?.maintenance_mode);
  const savedMessage =
    feedback.salvo === "ativada"
      ? "Modo de manutenção ativado. Os visitantes já estão vendo a página de aviso."
      : "Modo de manutenção desativado. O site público está disponível novamente.";

  return (
    <>
      <p className="eyebrow">Disponibilidade</p>
      <h1 className="display mt-2 text-5xl font-bold text-petroleo">Status do site</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-grafite/60">
        Controle o que os visitantes encontram sem precisar fazer um novo deploy.
      </p>

      {feedback.salvo ? (
        <p className="mt-6 flex max-w-3xl items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
          {savedMessage}
        </p>
      ) : null}
      {feedback.erro || error ? (
        <p role="alert" className="mt-6 flex max-w-3xl items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">
          <TriangleAlert className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
          Não foi possível consultar ou alterar o status do site. Tente novamente.
        </p>
      ) : null}

      <div className="mt-8 grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <form action={toggleMaintenanceMode} className="card p-6 sm:p-8">
          <input type="hidden" name="enabled" value={maintenance ? "false" : "true"} />

          <div className="flex items-start gap-4">
            <span
              className={`mt-1 size-3 shrink-0 rounded-full ${
                maintenance ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            <div>
              <strong className="text-xl text-petroleo">
                {maintenance ? "Manutenção ligada" : "Manutenção desligada"}
              </strong>
              <p className="mt-2 text-sm leading-7 text-grafite/65">
                {maintenance
                  ? "As páginas públicas exibem o aviso de manutenção. O painel administrativo continua acessível."
                  : "O conteúdo público está disponível normalmente para visitantes e mecanismos de busca."}
              </p>
            </div>
          </div>

          <label className="label mt-7">
            Mensagem exibida aos visitantes
            <textarea
              className="field min-h-28 resize-y"
              name="maintenance_message"
              defaultValue={
                data?.maintenance_message ??
                "Estamos preparando uma experiência ainda melhor. Volte em breve."
              }
              maxLength={280}
            />
          </label>

          <MaintenanceToggle enabled={maintenance} />
          <p className="fine-print mt-4">
            A mudança é imediata e fica salva no Supabase. O ADM e as APIs permanecem disponíveis.
          </p>
        </form>

        <aside className="grid content-start gap-4">
          <a
            href="/manutencao"
            target="_blank"
            rel="noreferrer"
            className="card flex items-center gap-3 p-5 text-sm font-bold text-petroleo transition hover:-translate-y-0.5"
          >
            <Eye size={19} aria-hidden="true" />
            Ver página de manutenção
          </a>
          <div className="rounded-2xl border border-petroleo/10 bg-white/55 p-5 text-sm leading-6 text-grafite/60">
            <ShieldCheck className="mb-3 text-emerald-600" size={21} aria-hidden="true" />
            <strong className="block text-petroleo">Acesso protegido</strong>
            Mesmo com a manutenção ligada, usuários não autenticados continuam sem acesso ao painel.
          </div>
        </aside>
      </div>
    </>
  );
}
