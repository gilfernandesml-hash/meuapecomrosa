const ORULO_HOST = "static.orulo.com.br";

export type CatalogImageSize = "card" | "gallery" | "full";

export function catalogImageUrl(url: string, size: CatalogImageSize = "gallery") {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === ORULO_HOST && (size === "card" || size === "gallery" || size === "full")) {
      return url.replace("/images/properties/xlarge/", "/images/properties/large/");
    }
    return url;
  } catch {
    return url;
  }
}
