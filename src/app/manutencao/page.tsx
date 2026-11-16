import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { site, whatsappUrl } from "@/lib/site";
import { createSupabaseServerClient, hasSupabaseEnv } from "@/lib/supabase/server";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Voltamos em breve",
  description:
    "O Meu Apê com Rosa está passando por uma atualização. O atendimento da Rosa continua disponível pelo WhatsApp.",
  robots: { index: false, follow: false, noarchive: true },
};

const steps = [
  ["01", "Entender o seu momento"],
  ["02", "Encontrar boas possibilidades"],
  ["03", "Acompanhar você até as chaves"],
] as const;

async function maintenanceMessage() {
  if (!hasSupabaseEnv()) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("site_settings")
      .select("maintenance_message")
      .eq("id", 1)
      .maybeSingle();
    return data?.maintenance_message?.trim() || null;
  } catch {
    return null;
  }
}

export default async function MaintenancePage() {
  const customMessage = await maintenanceMessage();

  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />

      <div className={styles.shell}>
        <header className={styles.header}>
          <Logo light />
          <div className={styles.status} role="status">
            <span className={styles.statusDot} aria-hidden="true" />
            Site em atualização
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.intro}>
            <p className={styles.kicker}>Cuidando de cada detalhe</p>
            <h1 className={styles.title}>
              Estamos preparando uma experiência <span>ainda melhor.</span>
            </h1>
            <p className={styles.lede}>
              {customMessage ??
                "O site está passando por uma breve atualização. Enquanto isso, você continua contando com a Rosa para tirar dúvidas e conversar sobre o seu primeiro imóvel."}
            </p>

            <div className={styles.actions}>
              <a
                className={styles.primaryAction}
                href={whatsappUrl(
                  "Olá, Rosa! Vi que o site está em atualização e gostaria de conversar sobre meu primeiro imóvel.",
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={20} aria-hidden="true" />
                Falar com a Rosa
              </a>
              <a className={styles.secondaryAction} href={`mailto:${site.email}`}>
                <Mail size={19} aria-hidden="true" />
                Enviar e-mail
              </a>
            </div>

            <div className={styles.serviceInfo}>
              <div>
                <ShieldCheck size={20} aria-hidden="true" />
                <span>
                  <strong>Atendimento funcionando</strong>
                  {site.serviceHours}
                </span>
              </div>
              <div>
                <MapPin size={20} aria-hidden="true" />
                <span>
                  <strong>{site.serviceArea}</strong>
                  {site.location}
                </span>
              </div>
            </div>
          </section>

          <aside className={styles.card} aria-label="Como a Rosa pode ajudar">
            <div className={styles.cardGlow} aria-hidden="true" />
            <div className={styles.cardTopline}>
              <span>Enquanto cuidamos do site</span>
              <span className={styles.sparkle} aria-hidden="true">
                <Sparkles size={21} />
              </span>
            </div>

            <div className={styles.cardCopy}>
              <p className={styles.cardNumber}>01</p>
              <h2>Seu sonho não precisa esperar.</h2>
              <p>
                O atendimento continua humano, próximo e sem complicação — do
                primeiro contato à entrega das chaves.
              </p>
            </div>

            <ol className={styles.steps}>
              {steps.map(([number, label]) => (
                <li key={number}>
                  <span>{number}</span>
                  <p>{label}</p>
                </li>
              ))}
            </ol>

            <div className={styles.signature}>
              <span className="brand-signature">Rosa Oliveira</span>
              <small>{site.creci}</small>
            </div>
          </aside>
        </div>

        <footer className={styles.footer}>
          <p>© {new Date().getFullYear()} {site.name}</p>
          <p>{site.slogan}</p>
        </footer>
      </div>
    </main>
  );
}
