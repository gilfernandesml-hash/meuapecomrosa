/**
 * Converte fotos de imóveis para WebP (máx. 1200px, qualidade ~78).
 *
 * Uso:
 *   node scripts/optimize-images.mjs --input ./tmp/fotos --output ./tmp/webp
 *   node scripts/optimize-images.mjs --url https://static.orulo.com.br/images/properties/xlarge/arquivo.jpg --output ./tmp/webp
 *
 * Upload para o Supabase Storage (opcional, usa variáveis já existentes no ambiente):
 *   node scripts/optimize-images.mjs --input ./tmp/fotos --output ./tmp/webp --upload --bucket property-images
 *
 * Sem --upload o script só gera arquivos locais. Não altera .env.
 */
import { createRequire } from "node:module";
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve("next/package.json"));
const sharp = nextRequire("sharp");

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}

function hasFlag(name) {
  return process.argv.includes(name);
}

async function toWebp(buffer, outputPath) {
  await sharp(buffer)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(outputPath);
  const after = (await stat(outputPath)).size;
  console.log(`${path.basename(outputPath)} -> ${Math.round(after / 1024)} KB`);
}

const inputDir = arg("--input");
const remoteUrl = arg("--url");
const outputDir = path.resolve(arg("--output") || "./tmp/webp");
await mkdir(outputDir, { recursive: true });

if (remoteUrl) {
  const response = await fetch(remoteUrl);
  if (!response.ok) throw new Error(`Falha ao baixar ${remoteUrl}: ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const name = path.parse(new URL(remoteUrl).pathname).name || "imagem";
  await toWebp(buffer, path.join(outputDir, `${name}.webp`));
} else if (inputDir) {
  const files = (await readdir(inputDir)).filter((file) => /\.(jpe?g|png|webp)$/i.test(file));
  for (const file of files) {
    const source = path.join(inputDir, file);
    const buffer = await sharp(source).toBuffer();
    await toWebp(buffer, path.join(outputDir, `${path.parse(file).name}.webp`));
  }
} else {
  console.log("Informe --input <pasta> ou --url <imagem>. Veja o cabeçalho deste arquivo.");
  process.exit(1);
}

if (hasFlag("--upload")) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = arg("--bucket") || "property-images";
  if (!url || !key) {
    console.log("Upload ignorado: defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente da sessão, sem alterar .env pelo script.");
    process.exit(0);
  }
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const files = (await readdir(outputDir)).filter((file) => file.endsWith(".webp"));
  for (const file of files) {
    const body = await sharp(path.join(outputDir, file)).toBuffer();
    const objectPath = `optimized/${file}`;
    const { error } = await supabase.storage.from(bucket).upload(objectPath, body, { contentType: "image/webp", upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
    console.log(`enviado: ${data.publicUrl}`);
  }
}
