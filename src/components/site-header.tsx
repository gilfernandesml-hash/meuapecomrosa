import Link from "next/link";
import { Menu, MessageCircle } from "lucide-react";
import { Logo } from "@/components/logo";
import { whatsappUrl } from "@/lib/site";

const nav = [["Imóveis", "/imoveis"], ["Bairros", "/bairros"], ["Minha Casa Minha Vida", "/minha-casa-minha-vida"], ["Primeiro imóvel", "/primeiro-imovel"], ["Sobre a Rosa", "/sobre-a-rosa"], ["Contato", "/contato"]];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-petroleo/10 bg-white">
      <div className="container-site flex min-h-20 items-center justify-between gap-3 sm:min-h-24 sm:gap-5">
        <Logo compact />
        <nav className="hidden items-center gap-5 text-[.78rem] font-bold text-petroleo xl:flex" aria-label="Navegação principal">
          {nav.map(([label, href]) => <Link key={href} href={href} className="transition hover:text-rose">{label}</Link>)}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <a className="btn btn-primary px-3 text-[.7rem] sm:px-4 sm:text-xs" href={whatsappUrl()} target="_blank" rel="noreferrer" data-tracking-placement="header">
            <MessageCircle size={16} />
            <span className="sm:hidden">WhatsApp</span>
            <span className="hidden sm:inline">Falar com a Rosa</span>
          </a>
          <details className="relative xl:hidden">
            <summary className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-petroleo/20" aria-label="Abrir menu"><Menu size={20} /></summary>
            <nav className="absolute right-0 top-14 z-50 grid w-72 gap-1 rounded-2xl border border-petroleo/10 bg-white p-3 shadow-2xl">
              {nav.map(([label, href]) => <Link key={href} href={href} className="rounded-xl px-4 py-3 font-bold text-petroleo hover:bg-creme">{label}</Link>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
