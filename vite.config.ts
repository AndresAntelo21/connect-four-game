import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Connect } from "vite";
import { readFileSync } from "node:fs";

const missingPage =
  (file: string): Connect.NextHandleFunction =>
  (req, res, next) => {
    if (["/", "/index.html"].includes(req.url?.split("?")[0] ?? ""))
      return next();
    if (
      !req.headers.accept?.includes("text/html") &&
      req.headers["sec-fetch-mode"] !== "navigate"
    )
      return next();
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(readFileSync(file));
  };
export default defineConfig({
  appType: "mpa",
  build: { rolldownOptions: { input: ["index.html", "404.html"] } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "missing-page",
      configureServer(server) {
        return () => server.middlewares.use(missingPage("404.html"));
      },
      configurePreviewServer(server) {
        return () => server.middlewares.use(missingPage("dist/404.html"));
      },
    },
  ],
});
