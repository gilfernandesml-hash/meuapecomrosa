"use client";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { consentSnapshot, getConsent, saveConsent, serverConsentSnapshot, subscribeConsent } from "@/lib/tracking/client";

export function PrivacyPreferences() {
  const saved=useSyncExternalStore(subscribeConsent,consentSnapshot,serverConsentSnapshot);
  const [opened,setOpened]=useState(false);
  const visible=opened || !saved;
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();const data=new FormData(event.currentTarget);
    saveConsent({analytics:data.has("analytics"),marketing:data.has("marketing")});setOpened(false);
  }
  useEffect(() => {
    document.documentElement.dataset.cookieBanner = visible ? "open" : "closed";
    return () => { delete document.documentElement.dataset.cookieBanner; };
  }, [visible]);
  const consent=saved?JSON.parse(saved):{analytics:false,marketing:false};
  return <>
    <div className="bg-petroleo px-5 pb-7 text-center"><button type="button" onClick={()=>setOpened(true)} className="min-h-12 text-xs text-white/75 underline">Preferências de privacidade</button></div>
    {visible && <aside aria-label="Preferências de privacidade" className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-h-[34vh] max-w-xl overflow-y-auto rounded-2xl border border-petroleo/15 bg-white p-3 shadow-2xl sm:inset-x-auto sm:left-5 sm:mx-0 sm:max-h-[80vh] sm:p-6">
      <p className="font-bold text-petroleo">Você escolhe como navegar</p>
      <p className="mt-1 text-xs leading-5 text-grafite/75 sm:mt-2 sm:text-sm sm:leading-6">Usamos registros essenciais para o atendimento. Você decide as medições opcionais. <Link href="/politica-de-privacidade" className="underline">Entenda o uso dos dados.</Link></p>
      <form key={saved || "initial"} onSubmit={submit} className="mt-2 grid gap-1">
        <label className="flex min-h-9 items-center gap-3 text-xs sm:text-sm"><input type="checkbox" name="analytics" defaultChecked={consent.analytics} className="size-4 accent-petroleo"/> Estatísticas de navegação e melhoria do site</label>
        <label className="flex min-h-9 items-center gap-3 text-xs sm:text-sm"><input type="checkbox" name="marketing" defaultChecked={consent.marketing} className="size-4 accent-petroleo"/> Medição de anúncios</label>
        <div className="mt-2 flex gap-2"><button type="button" className="btn btn-secondary min-h-11 flex-1 whitespace-nowrap px-3 text-xs sm:text-sm" onClick={()=>{saveConsent({analytics:false,marketing:false});setOpened(false);}}>Só essenciais</button><button type="submit" className="btn btn-primary min-h-11 flex-1 whitespace-nowrap px-3 text-xs sm:text-sm">Salvar escolhas</button></div>
        {opened && <button type="button" className="min-h-11 text-sm text-petroleo" onClick={()=>{if(!saved)saveConsent(getConsent());setOpened(false);}}>Fechar</button>}
      </form>
    </aside>}
  </>;
}
