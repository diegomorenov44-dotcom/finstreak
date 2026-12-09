// Genera los iconos PWA (PNG) desde el logo. Uso: node scripts/generar-iconos.mjs
// Usa sharp (ya instalado como dependencia de Next). Fondo navy a sangre.
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const NAVY = "#1c2333";
const svg = readFileSync("public/logo-af.svg", "utf8");
// Solo las barras (sin el cuadrado redondeado del logo): se dibuja el fondo aparte.
const glifo = svg.replace(/<rect width="64" height="64"[^>]*\/>/, "").replace(/<svg[^>]*>|<\/svg>/g, "");

// escala = porcentaje del lienzo que ocupa el glifo (el logo ocupa ~50 de 64 uds.)
function icono(size, escala) {
  const lado = 64 / escala; // lado del viewBox visible
  const off = (64 - lado) / 2;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${off} ${off} ${lado} ${lado}"><rect x="${off}" y="${off}" width="${lado}" height="${lado}" fill="${NAVY}"/>${glifo}</svg>`;
  return sharp(Buffer.from(s)).png();
}

const salidas = [
  ["public/icons/icon-192.png", 192, 0.9],
  ["public/icons/icon-512.png", 512, 0.9],
  ["public/icons/icon-maskable-512.png", 512, 0.66], // zona segura del 80% central
  ["src/app/apple-icon.png", 180, 0.9],
];
for (const [ruta, size, escala] of salidas) {
  writeFileSync(ruta, await icono(size, escala).toBuffer());
  console.log("ok", ruta);
}
