import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

export default defineConfig({
  base: "./",
  server: {
    host: true,
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("node_modules/three/")) return "three-vendor";
          if (id.includes("node_modules/@xyflow/")) return "xyflow-vendor";
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return "react-vendor";
          }
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "serve-ua-knowledge-graph",
      configureServer(server) {
        server.middlewares.use("/knowledge-graph.json", (_req, res, next) => {
          const uaGraph = path.resolve(process.cwd(), ".ua/knowledge-graph.json");
          if (fs.existsSync(uaGraph)) {
            res.setHeader("Content-Type", "application/json");
            res.end(fs.readFileSync(uaGraph, "utf-8"));
            return;
          }
          next();
        });
      },
    },
  ],
});
