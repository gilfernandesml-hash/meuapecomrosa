import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/site";

export function PropertyWhatsappBar({
  priceLabel,
  message,
  propertyId,
  propertySlug,
}: {
  priceLabel: string;
  message: string;
  propertyId?: string;
  propertySlug: string;
}) {
  return (
    <div data-property-whatsapp-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-petroleo/10 bg-white/95 px-4 py-3 shadow-[0_-12px_30px_rgb(23_63_53_/_0.12)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-[1320px] items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[.68rem] font-bold uppercase tracking-[0.14em] text-rose">Valor indicativo</p>
          <p className="truncate text-sm font-extrabold text-petroleo">{priceLabel}</p>
        </div>
        <a
          href={whatsappUrl(message)}
          target="_blank"
          rel="noreferrer"
          data-property-id={propertyId}
          data-property-slug={propertySlug}
          data-tracking-placement="property"
          className="btn min-h-12 shrink-0 bg-whatsapp px-4 text-xs text-white"
        >
          <MessageCircle size={18} />
          Falar com Rosa no WhatsApp
        </a>
      </div>
    </div>
  );
}
