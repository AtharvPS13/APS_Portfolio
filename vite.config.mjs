import { defineConfig } from "vite";
import { resolve } from "node:path";
import {
  header,
  navigation,
  hero,
  projects,
  background,
  footer,
} from "./scripts/content.mjs";

export default defineConfig({
  base: process.env.PAGES_BASE || "./",
  plugins: [
    {
      name: "portfolio-content",
      transformIndexHtml: {
        order: "pre",
        handler(html, { filename }) {
          const quick = filename
            .replaceAll("\\", "/")
            .endsWith("/quick/index.html");
          return html
            .replace("<!--header-->", () => header(quick))
            .replace("<!--navigation-->", () => navigation(quick))
            .replace("<!--hero-->", () => hero())
            .replace("<!--projects-->", () => projects(quick))
            .replace("<!--background-->", () => background(quick))
            .replace("<!--footer-->", () => footer());
        },
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        index: resolve("index.html"),
        quick: resolve("quick/index.html"),
      },
    },
  },
});
