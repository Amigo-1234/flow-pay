// Rebuilds the PWA icons from src/config/brand.ts.
import { readFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const source = await readFile(new URL("../src/config/brand.ts", import.meta.url), "utf8");
const primary = source.match(/primary: "(#[0-9a-fA-F]{6})"/)[1];
const ink = source.match(/onPrimary: "(#[0-9a-fA-F]{6})"/)[1];
const paths = source.match(/"M[^"]+Z"/g).map((d) => `<path d=${d}/>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="${primary}"/><g fill="${ink}" transform="translate(112 112) scale(12)">${paths}</g></svg>`;

const out = new URL("../public/icons/", import.meta.url);
await mkdir(out, { recursive: true });
for (const [name, size] of [["icon-512", 512], ["icon-192", 192], ["apple-touch-icon", 180]]) {
  await sharp(Buffer.from(svg)).resize(size).png().toFile(new URL(`${name}.png`, out).pathname);
}
console.log("Icons written to public/icons");
