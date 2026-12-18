// Run with a local installation of Sharp, or SHARP_MODULE pointing to one.
// This renders the repository's vector mark; no remote artwork is fetched.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const sharp = require(process.env.SHARP_MODULE || "sharp");
const asset = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const source = await readFile(asset("favicon.svg"), "utf8");
const background = "#0b4035";

// Sharp doesn't evaluate the SVG viewport media query. Select the same
// compact drawing for small rasters and render from a 512px master.
const tab = source.replace("</svg>", "<style>#atlas{display:none} #tab{display:inline}</style></svg>");
function render(size) {
  const svg = size < 32 ? tab : source;
  return sharp(Buffer.from(svg), { density: 72 * (512 / 64) }).resize(size, size);
}

// Let each launcher mask the full-bleed tile.
for (const [name, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["favicon.png", 512]]) {
  await render(size).flatten({ background }).png().toFile(asset(name));
}

// Keep the book's lower corners inside the maskable safe circle (40% radius).
const inset = 76;
await render(512 - 2 * inset)
  .flatten({ background })
  .extend({ top: inset, bottom: inset, left: inset, right: inset, background })
  .png().toFile(asset("icon-maskable.png"));

const sizes = [16, 32, 48, 64];
const images = await Promise.all(sizes.map((size) => render(size).png().toBuffer()));
const directory = Buffer.alloc(6 + images.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(images.length, 4);
let offset = directory.length;
images.forEach((image, index) => {
  const entry = 6 + index * 16;
  directory[entry] = sizes[index];
  directory[entry + 1] = directory[entry];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(image.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile(asset("favicon.ico"), Buffer.concat([directory, ...images]));
