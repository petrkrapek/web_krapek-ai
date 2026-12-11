import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://krapek.ai",
  output: "static",
  compressHTML: false,
  trailingSlash: "never",
  build: { format: "file" },
});
