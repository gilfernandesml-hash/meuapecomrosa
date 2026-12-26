import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";

const EXPECTED_PRODUCTION_REF = "wjhgkqczmqvwodjdsutq";
const SOURCE = "vila11";
const DEFAULT_INPUT = "../Gil-corretorsp/reports/vila11-empreendimentos-2026-11-27.json";
const CONSUMER_BASE_URL = "https://vila11.com.br";

const LOCATION_HOOKS = {
  "vila-mariana": "A localização facilita o acesso ao Metrô Paraíso, à Avenida Paulista, a hospitais, parques e serviços essenciais.",
  "vila-madalena": "No eixo Vila Madalena–Pompeia, o endereço combina vida cultural, gastronomia, mobilidade e uma rotina urbana cheia de personalidade.",
  pinheiros: "Perto do Metrô Fradique Coutinho e da Faria Lima, o endereço aproxima gastronomia, trabalho, cultura e lazer.",
  "paraiso-paulista": "Entre o Paraíso e o eixo da Avenida Paulista, o empreendimento fica próximo de metrô, hospitais, centros culturais e serviços completos.",
  paraiso: "No Paraíso, a rotina ganha mobilidade para a Paulista, o Parque Ibirapuera e diferentes regiões da cidade.",
  "mourato-coelho": "Em Pinheiros, a Rua Mourato Coelho conecta o morador à gastronomia, à cultura e aos principais corredores de mobilidade do bairro.",
  "melo-alves": "No Jardim Paulista, a Rua Melo Alves oferece uma experiência de bairro sofisticada, próxima à Paulista, aos Jardins e a uma ampla rede de serviços.",
  itaim: "No Itaim Bibi, o empreendimento fica perto do polo financeiro, de restaurantes reconhecidos e do Parque Ibirapuera.",
  "capote-valente": "Em Pinheiros, próximo à Vila Madalena, o endereço equilibra mobilidade, vida cultural e conveniência para a rotina.",
  brooklin: "Na Avenida Berrini, o empreendimento atende quem deseja morar perto do principal polo corporativo do Brooklin e da zona sul.",
  "bela-vista": "Na Bela Vista, a localização aproxima Avenida Paulista, hospitais, universidades, cultura e transporte público.",
  "alameda-itu": "No Jardim Paulista, a Alameda Itu oferece acesso rápido à Avenida Paulista, aos Jardins e a uma das infraestruturas mais completas de São Paulo.",
};

function hasFlag(name) {
  return process.argv.slice(2).includes(name);
}

function argumentValue(prefix) {
  const argument = process.argv.slice(2).find((item) => item.startsWith(`${prefix}=`));
  return argument ? argument.slice(prefix.length + 1) : null;
}

function timestampForFile(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, "-").replace("T", "_").replace("Z", "");
}

function parseEnvFile(contents) {
  const values = {};
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function projectRefFromUrl(url) {
  try {
    return new URL(url).hostname.match(/^([a-z0-9]+)\.supabase\.co$/i)?.[1] ?? null;
  } catch {
    return null;
  }
}

function decodeHtml(value = "") {
  return value
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function stripHtml(value = "") {
  return decodeHtml(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function parseBrazilianNumber(value) {
  if (value == null) return null;
  const normalized = String(value).replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseArea(value) {
  const match = String(value ?? "").match(/(\d+(?:[,.]\d+)?)\s*m(?:²|2)/i);
  if (!match) return null;
  const parsed = Number(match[1].replace(",", "."));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function truncate(value, maxLength) {
  const text = String(value ?? "").trim();
  return text.length <= maxLength ? text : `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

function formatArea(value) {
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} m²`;
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

async function fetchHtml(url) {
  const response = await fetch(url, { headers: { "user-agent": "MeuApeComRosa catalog import (official Vila 11 public pages)" } });
  if (!response.ok) throw new Error(`Falha ao consultar ${url}: HTTP ${response.status}`);
  return response.text();
}

function extractOfficialTypologies(html) {
  const section = html.match(/<section id="unidades"[\s\S]*?<\/section>/i)?.[0];
  if (!section) return [];
  const starts = [...section.matchAll(/<div class="p-2 bg-white h-full flex flex-col">/g)].map((match) => match.index);
  const typologies = [];

  for (const [index, start] of starts.entries()) {
    const end = starts[index + 1] ?? section.length;
    const card = section.slice(start, end);
    const title = stripHtml(card.match(/<h5\b[^>]*>([\s\S]*?)<\/h5>/i)?.[1] ?? "").replace(/\bDormitório\s+s\b/gi, "Dormitórios");
    const detail = stripHtml(card.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "");
    const area = parseArea(detail);
    if (!title || !area) continue;
    const isStudio = /studio/i.test(title);
    const bedroomMatch = title.match(/\b([012])\s*dorm/i);
    const bedrooms = isStudio ? 0 : bedroomMatch ? Number(bedroomMatch[1]) : null;
    if (bedrooms == null || bedrooms > 2) continue;
    const features = [...card.matchAll(/<li\b[^>]*>[\s\S]*?<span\b[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/li>/gi)]
      .map((match) => stripHtml(match[1]))
      .filter(Boolean);
    typologies.push({ title, area, bedrooms, features });
  }
  return typologies;
}

function parseOfficialPage(html, consumerUrl) {
  const priceText = html.match(/Unidades a partir de[\s\S]{0,500}?R\$\s*([\d.]+(?:,\d{2})?)/i)?.[1];
  const startingPrice = parseBrazilianNumber(priceText);
  const typologies = extractOfficialTypologies(html);
  if (!startingPrice || startingPrice <= 0) throw new Error(`Preço inicial não encontrado em ${consumerUrl}`);
  if (typologies.length === 0) throw new Error(`Tipologias atuais não encontradas em ${consumerUrl}`);
  return { startingPrice, typologies };
}

function parseAddress(value) {
  const streetPart = String(value ?? "").split(/\s+[—–-]\s+/)[0].trim();
  const match = streetPart.match(/^(.*?),\s*([^,]+)$/);
  return match ? { address: match[1].trim(), number: match[2].trim() } : { address: streetPart, number: null };
}

function typologySummary(typologies) {
  return typologies.map((item) => `${item.title} com ${formatArea(item.area)}`).join("; ");
}

function buildDescription(property, official, consumerSlug) {
  const hook = LOCATION_HOOKS[consumerSlug] ?? `Em ${property.catalog_neighborhood}, a localização reúne mobilidade e conveniência para o dia a dia.`;
  return [
    `O ${property.title} é uma opção de locação para quem procura praticidade, conforto e boa localização em ${property.catalog_neighborhood}. ${hook}`,
    `As tipologias apresentadas atualmente pela Vila 11 são: ${typologySummary(official.typologies)}. Há opções semimobiliadas ou mobiliadas, com cozinha equipada e soluções pensadas para uma mudança mais simples.`,
    `A experiência Vila 11 oferece contratação digital e locação sem fiador. O aluguel anunciado parte de ${formatCurrency(official.startingPrice)} por mês e pode variar conforme planta, mobília, unidade e disponibilidade.`,
    `Fale com a Rosa para confirmar valores, comparar as opções disponíveis e agendar uma visita.`,
  ].join("\n\n");
}

function buildPropertyPayload(property, official, consumerSlug, consumerUrl, syncedAt) {
  const areas = official.typologies.map((item) => item.area);
  const bedrooms = official.typologies.map((item) => item.bedrooms);
  const minimumArea = Math.min(...areas);
  const maximumArea = Math.max(...areas);
  const minimumBedrooms = Math.min(...bedrooms);
  const maximumBedrooms = Math.max(...bedrooms);
  const address = parseAddress(property.address);
  const typeWords = minimumBedrooms === 0 ? "studios e apartamentos" : "apartamentos";
  const name = `${property.title} — ${typeWords} para alugar`;
  const metaDescription = `${property.title} para alugar em ${property.catalog_neighborhood}, com ${typologySummary(official.typologies)}. Aluguel a partir de ${formatCurrency(official.startingPrice)}/mês.`;

  return {
    name,
    full_name: `${property.title} — ${typeWords} para locação em ${property.catalog_neighborhood}`,
    slug: `${property.slug}-${typeWords.replace(/\s+/g, "-")}-para-alugar`,
    seo_slug: `${slugify(property.title)}-aluguel-${slugify(property.catalog_neighborhood)}`,
    description: buildDescription(property, official, consumerSlug),
    short_description: truncate(`${property.title} para locação em ${property.catalog_neighborhood}: ${typologySummary(official.typologies)}, com contratação digital e aluguel sem fiador.`, 310),
    property_type: "apartment",
    profile: "Locação residencial",
    phase: "Pronto",
    purpose: "rent",
    builder: "Vila 11",
    developer: "Vila 11",
    address: address.address,
    number: address.number,
    neighborhood: property.catalog_neighborhood,
    city: "São Paulo",
    state: "SP",
    zipcode: null,
    latitude: null,
    longitude: null,
    area_min: minimumArea,
    area_max: maximumArea,
    bedrooms_min: minimumBedrooms,
    bedrooms_max: maximumBedrooms,
    suites_min: null,
    suites_max: null,
    bathrooms_min: null,
    bathrooms_max: null,
    parking_min: null,
    parking_max: null,
    price: official.startingPrice,
    promotional_price: null,
    price_label: `A partir de ${formatCurrency(official.startingPrice)}/mês`,
    featured: false,
    status: "available",
    is_mcmv: false,
    is_his1: false,
    is_his2: false,
    is_hmp: false,
    is_r2v: false,
    is_nr: false,
    fgts_possible: false,
    source: SOURCE,
    source_id: property.slug,
    source_url: consumerUrl,
    last_synced_at: syncedAt,
    meta_title: truncate(`${property.title} para alugar em ${property.catalog_neighborhood} | Meu Apê com Rosa`, 255),
    meta_description: truncate(metaDescription, 320),
    keywords: unique([
      `${property.title} aluguel`,
      `apartamento para alugar em ${property.catalog_neighborhood}`,
      minimumBedrooms === 0 ? `studio para alugar em ${property.catalog_neighborhood}` : null,
      `aluguel sem fiador ${property.catalog_neighborhood}`,
      "Vila 11 São Paulo",
    ]),
    indexable: true,
  };
}

function buildImages(propertyId, property) {
  const seen = new Set();
  const rows = [];
  for (const media of [property.cover, ...property.images].filter(Boolean)) {
    if (!media.url || seen.has(media.url)) continue;
    seen.add(media.url);
    rows.push({
      property_id: propertyId,
      storage_path: `external/vila11/${property.slug}/foto-${String(rows.length + 1).padStart(3, "0")}`,
      public_url: media.url,
      caption: truncate(media.alt || property.title, 255),
      alt_text: truncate(`${property.title} — ${media.alt || `foto ${rows.length + 1}`}`, 255),
      is_cover: rows.length === 0,
      sort_order: rows.length,
    });
  }
  return rows;
}

function buildFloorplans(propertyId, property) {
  const seen = new Set();
  const rows = [];
  for (const media of property.floor_plans ?? []) {
    if (!media.url || seen.has(media.url)) continue;
    seen.add(media.url);
    rows.push({
      property_id: propertyId,
      storage_path: `external/vila11/${property.slug}/planta-${String(rows.length + 1).padStart(3, "0")}`,
      public_url: media.url,
      name: truncate(media.alt || `Planta ${rows.length + 1}`, 255),
      caption: "Planta fornecida pela Vila 11. Disponibilidade sujeita a confirmação.",
      alt_text: truncate(`${property.title} — ${media.alt || `planta ${rows.length + 1}`}`, 255),
      sort_order: rows.length,
    });
  }
  return rows;
}

function buildFeatures(propertyId, official) {
  const names = unique([
    ...official.typologies.map((item) => `${item.title} — ${formatArea(item.area)}`),
    ...official.typologies.flatMap((item) => item.features),
    "Contratação digital",
    "Locação sem fiador",
    "Opções semimobiliadas ou mobiliadas",
  ]);
  return names.map((name, index) => ({ property_id: propertyId, category: index < official.typologies.length ? "tipologia" : "general", name, sort_order: index }));
}

async function prepareItems(report) {
  const items = [];
  if (report.properties.length !== 12) throw new Error(`Esperados 12 empreendimentos; encontrados ${report.properties.length}.`);
  for (const [index, property] of report.properties.entries()) {
    const consumerSlug = property.slug.replace(/^vila-11-/, "");
    const consumerUrl = `${CONSUMER_BASE_URL}/unidade/${consumerSlug}/`;
    process.stdout.write(`[${index + 1}/${report.properties.length}] Validando ${consumerUrl}\n`);
    const official = parseOfficialPage(await fetchHtml(consumerUrl), consumerUrl);
    const syncedAt = new Date().toISOString();
    items.push({
      source: property,
      consumerSlug,
      consumerUrl,
      official,
      payload: buildPropertyPayload(property, official, consumerSlug, consumerUrl, syncedAt),
      expectedPhotos: buildImages("preview", property).length,
      expectedFloorplans: buildFloorplans("preview", property).length,
      expectedFeatures: buildFeatures("preview", official).length,
      expectedTypologies: official.typologies.length,
    });
  }
  return items;
}

async function preflight(client, items) {
  const slugs = items.map((item) => item.payload.slug);
  const sourceIds = items.map((item) => item.payload.source_id);
  const [sourceResult, slugResult, sourceIdResult] = await Promise.all([
    client.from("properties").select("id,name,slug,source,source_id,status").eq("source", SOURCE),
    client.from("properties").select("id,name,slug,source,source_id,status").in("slug", slugs),
    client.from("properties").select("id,name,slug,source,source_id,status").in("source_id", sourceIds),
  ]);
  const error = sourceResult.error ?? slugResult.error ?? sourceIdResult.error;
  if (error) throw new Error(`Falha no preflight do Supabase: ${error.message}`);
  const collisions = [...(sourceResult.data ?? []), ...(slugResult.data ?? []), ...(sourceIdResult.data ?? [])]
    .filter((row, index, rows) => rows.findIndex((candidate) => candidate.id === row.id) === index);
  if (collisions.length > 0) throw new Error(`Importação abortada: ${collisions.length} registro(s) existente(s) colidem com a Vila 11.`);
  if (new Set(slugs).size !== slugs.length || new Set(sourceIds).size !== sourceIds.length) throw new Error("Plano local contém slugs ou IDs externos duplicados.");
  return { collisions };
}

async function insertRowsInBatches(client, table, rows, batchSize = 100) {
  for (let index = 0; index < rows.length; index += batchSize) {
    const { error } = await client.from(table).insert(rows.slice(index, index + batchSize));
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

async function rollbackCreatedProperties(client, propertyIds) {
  if (propertyIds.length === 0) return;
  const { error } = await client.from("properties").delete().in("id", propertyIds);
  if (error) throw new Error(`Falha ao reverter imóveis criados: ${error.message}`);
}

async function verifyImport(client, propertyIds) {
  const [properties, images, floorplans, features] = await Promise.all([
    client.from("properties").select("id,code,name,slug,neighborhood,price,price_label,purpose,status,source,source_id,indexable").in("id", propertyIds).order("name"),
    client.from("property_images").select("id,property_id,is_cover,public_url").in("property_id", propertyIds),
    client.from("property_floorplans").select("id,property_id,name,public_url").in("property_id", propertyIds),
    client.from("property_features").select("id,property_id,name,category").in("property_id", propertyIds),
  ]);
  const error = properties.error ?? images.error ?? floorplans.error ?? features.error;
  if (error) throw new Error(`Falha na verificação pós-importação: ${error.message}`);
  return { properties: properties.data ?? [], images: images.data ?? [], floorplans: floorplans.data ?? [], features: features.data ?? [] };
}

async function main() {
  const apply = hasFlag("--apply");
  const inputPath = path.resolve(process.cwd(), argumentValue("--input") ?? DEFAULT_INPUT);
  const reportDirectory = path.resolve(process.cwd(), "reports");
  const report = JSON.parse(await fs.readFile(inputPath, "utf8"));
  const items = await prepareItems(report);
  const totals = {
    properties: items.length,
    photos: items.reduce((total, item) => total + item.expectedPhotos, 0),
    floorplans: items.reduce((total, item) => total + item.expectedFloorplans, 0),
    features: items.reduce((total, item) => total + item.expectedFeatures, 0),
    typologies: items.reduce((total, item) => total + item.expectedTypologies, 0),
  };
  const plan = {
    generated_at: new Date().toISOString(),
    mode: apply ? "apply" : "dry-run",
    input: inputPath,
    totals,
    items: items.map((item) => ({
      source_id: item.payload.source_id,
      name: item.payload.name,
      slug: item.payload.slug,
      neighborhood: item.payload.neighborhood,
      price: item.payload.price,
      consumer_url: item.consumerUrl,
      typologies: item.official.typologies,
      photos: item.expectedPhotos,
      floorplans: item.expectedFloorplans,
      features: item.expectedFeatures,
    })),
  };
  await fs.mkdir(reportDirectory, { recursive: true });
  const planPath = path.join(reportDirectory, `vila11-import-plan-${timestampForFile()}.json`);
  await fs.writeFile(planPath, `${JSON.stringify(plan, null, 2)}\n`, "utf8");

  if (!apply) {
    process.stdout.write(`\nDry-run concluído. Plano: ${planPath}\n`);
    process.stdout.write(`Imóveis: ${totals.properties}; fotos: ${totals.photos}; plantas: ${totals.floorplans}; tipologias: ${totals.typologies}.\n`);
    return;
  }

  const confirmation = argumentValue("--confirm-production-ref");
  if (confirmation !== EXPECTED_PRODUCTION_REF) throw new Error(`Aplicação bloqueada. Confirme com --confirm-production-ref=${EXPECTED_PRODUCTION_REF}.`);
  const env = parseEnvFile(await fs.readFile(path.resolve(process.cwd(), ".env.local"), "utf8"));
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) throw new Error("NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausente em .env.local.");
  const targetRef = projectRefFromUrl(supabaseUrl);
  if (targetRef !== EXPECTED_PRODUCTION_REF || confirmation !== targetRef) throw new Error(`Projeto Supabase inesperado: ${targetRef ?? "desconhecido"}.`);
  const client = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const preflightResult = await preflight(client, items);
  const backupPath = path.join(reportDirectory, `vila11-production-backup-preimport-${timestampForFile()}.json`);
  await fs.writeFile(backupPath, `${JSON.stringify({ created_at: new Date().toISOString(), target_ref: targetRef, source: SOURCE, collisions: preflightResult.collisions }, null, 2)}\n`, "utf8");

  const createdIds = [];
  const inserted = [];
  try {
    for (const [index, item] of items.entries()) {
      process.stdout.write(`[${index + 1}/${items.length}] Cadastrando ${item.payload.name}\n`);
      const { data: property, error } = await client.from("properties").insert(item.payload).select("id,code,name,slug").single();
      if (error) throw new Error(`properties (${item.payload.slug}): ${error.message}`);
      createdIds.push(property.id);
      const images = buildImages(property.id, item.source);
      const floorplans = buildFloorplans(property.id, item.source);
      const features = buildFeatures(property.id, item.official);
      await insertRowsInBatches(client, "property_images", images);
      await insertRowsInBatches(client, "property_floorplans", floorplans);
      await insertRowsInBatches(client, "property_features", features);
      inserted.push({ ...property, photos: images.length, floorplans: floorplans.length, features: features.length, typologies: item.official.typologies.length });
    }

    const verification = await verifyImport(client, createdIds);
    if (verification.properties.length !== totals.properties || verification.images.length !== totals.photos || verification.floorplans.length !== totals.floorplans || verification.features.length !== totals.features) {
      throw new Error(`Contagens pós-importação divergentes: ${JSON.stringify({ properties: verification.properties.length, photos: verification.images.length, floorplans: verification.floorplans.length, features: verification.features.length })}`);
    }
    const invalidProperties = verification.properties.filter((item) => item.status !== "available" || item.purpose !== "rent" || item.source !== SOURCE || item.indexable !== true || Number(item.price) <= 0);
    if (invalidProperties.length > 0) throw new Error(`${invalidProperties.length} imóvel(is) falharam na validação de publicação.`);
    const receiptPath = path.join(reportDirectory, `vila11-import-receipt-${timestampForFile()}.json`);
    await fs.writeFile(receiptPath, `${JSON.stringify({ completed_at: new Date().toISOString(), target_ref: targetRef, plan_path: planPath, backup_path: backupPath, totals, inserted, verification }, null, 2)}\n`, "utf8");
    process.stdout.write(`\nImportação concluída no projeto ${targetRef}.\nRecibo: ${receiptPath}\n`);
    process.stdout.write(`Imóveis: ${totals.properties}; fotos: ${totals.photos}; plantas: ${totals.floorplans}; tipologias descritas: ${totals.typologies}.\n`);
  } catch (error) {
    process.stderr.write(`Falha durante a importação: ${error instanceof Error ? error.message : String(error)}\n`);
    try {
      await rollbackCreatedProperties(client, createdIds);
      process.stderr.write(`Reversão concluída para ${createdIds.length} imóvel(is) criado(s).\n`);
    } catch (rollbackError) {
      process.stderr.write(`ATENÇÃO: falha na reversão: ${rollbackError instanceof Error ? rollbackError.message : String(rollbackError)}\n`);
    }
    throw error;
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});
