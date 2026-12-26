"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/lib/site";

export function WhatsappFloat() {
  const pathname = usePathname();
  const hideOnMobileProperty = pathname.startsWith("/imoveis/") && pathname !== "/imoveis";

  return (
    <a
      href={whatsappUrl()}
      target="_blank"
      rel="noreferrer"
      aria-label="Conversar com Rosa pelo WhatsApp"
      data-tracking-placement="float"
      className={`whatsapp-float fixed right-5 z-50 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-xl transition hover:scale-105 ${hideOnMobileProperty ? "bottom-5 max-lg:hidden" : "bottom-5"}`}
    >
      <MessageCircle />
    </a>
  );
}
