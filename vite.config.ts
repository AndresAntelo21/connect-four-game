import react from "@vitejs/plugin-react";
import { defineConfig, type Connect } from "vite";
import { readFileSync } from "node:fs";

const missingPage: Connect.NextHandleFunction = (req, res, next) => {
  if (["/", "/index.html"].includes(req.url?.split("?")[0] ?? ""))
    return next();
  if (
    !req.headers.accept?.includes("text/html") &&
    req.headers["sec-fetch-mode"] !== "navigate"
  )
    return next();
  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  res.end(readFileSync("public/404.html"));
};
export default defineConfig({
  appType: "mpa",
  plugins: [
    react(),
    {
      name: "missing-page",
      configureServer(server) {
        return () => server.middlewares.use(missingPage);
      },
      configurePreviewServer(server) {
        return () => server.middlewares.use(missingPage);
      },
    },
  ],
});
