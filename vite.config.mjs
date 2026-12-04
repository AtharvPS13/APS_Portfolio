import { defineConfig } from "vite";
import { resolve } from "node:path";
import {
  templates,
  quickBody,
  directory,
  projectCards,
} from "./scripts/content.mjs";
export default defineConfig({
  base: process.env.PAGES_BASE || "./",
  plugins: [
    {
      name: "portfolio-content",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return html
            .replace("<!--entries-->", templates())
            .replace("<!--quick-->", quickBody())
            .replace("<!--directory-->", directory())
            .replace("<!--projects-->", projectCards());
        },
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        world: resolve("index.html"),
        quick: resolve("quick/index.html"),
      },
    },
  },
});
