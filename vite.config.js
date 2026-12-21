import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// CI compares independent local and Docker builds byte for byte. Include the
// public data as well as Vite's chunks so a data-only release also prompts.
const versionManifest = {
  name: "bible-map-version",
  apply: "build",
  writeBundle({ dir }) {
    const hash = createHash("sha256");
    for (const name of readdirSync(dir, { recursive: true }).sort()) {
      const path = join(dir, name);
      if (statSync(path).isFile()) hash.update(name).update("\0").update(readFileSync(path));
    }
    const version = hash.digest("hex");
    const index = join(dir, "index.html");
    const html = readFileSync(index, "utf8");
    writeFileSync(index, html.replace("</head>", `  <meta name="bible-map-version" content="${version}">\n</head>`));
    writeFileSync(join(dir, "version.json"), JSON.stringify({ version }));
  }
};

export default defineConfig({
  plugins: [react(), versionManifest],
  build: {
    chunkSizeWarningLimit: 1200
  }
});
