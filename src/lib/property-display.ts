import { startingPriceLabel, type Property } from "@/lib/properties";

export function isResidentialListing(property: Pick<Property, "property_type">) {
  return property.property_type !== "commercial";
}

export function bedroomLabel(property: Pick<Property, "property_type" | "bedrooms_min" | "bedrooms_max">) {
  if (property.property_type === "commercial") return "Comercial";
  const min = property.bedrooms_min;
  const max = property.bedrooms_max;
  const studio = property.property_type === "studio" || min === 0;
  if (studio && (max ?? 0) >= 1) return "Studio e 1 dorm.";
  if (studio) return "Studio";
  if (min !== null && max !== null && min !== max) return `${min} a ${max} dorms.`;
  if (min !== null) return `${min} dorms.`;
  if (max !== null) return `Até ${max} dorms.`;
  return "Sob consulta";
}

export function propertyPriceLabel(property: Pick<Property, "price" | "price_label">) {
  return startingPriceLabel(property);
}

export function matchesBedroomFilter(property: Pick<Property, "property_type" | "bedrooms_min" | "bedrooms_max">, value: string) {
  if (!value) return true;
  if (value === "studio" || value === "0" || value === "studio-1") {
    const studio = property.property_type === "studio" || property.bedrooms_min === 0;
    const one = property.bedrooms_min === 1 || property.bedrooms_max === 1 || (property.bedrooms_min !== null && property.bedrooms_max !== null && property.bedrooms_min <= 1 && property.bedrooms_max >= 1);
    return value === "studio-1" ? studio || one : studio;
  }
  const bedrooms = Number(value);
  if (!Number.isFinite(bedrooms) || bedrooms <= 0) return true;
  return property.bedrooms_min === bedrooms || property.bedrooms_max === bedrooms || (property.bedrooms_min !== null && property.bedrooms_max !== null && property.bedrooms_min <= bedrooms && property.bedrooms_max >= bedrooms);
}

export function normalizeSeoText(value: string) {
  return value
    .replace(/\br\$/gi, "R$")
    .replace(/\s*\|\s*Meu Apê com Rosa(\s*\|\s*Meu Apê com Rosa)+/gi, " | Meu Apê com Rosa")
    .replace(/^(Meu Apê com Rosa\s*\|\s*)+/i, "")
    .trim();
}

export function seoTitle(value: string) {
  return normalizeSeoText(value).replace(/\s*\|\s*Meu Apê com Rosa$/i, "").trim();
}
