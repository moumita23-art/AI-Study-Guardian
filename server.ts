import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const args = process.argv.slice(2);
  const portArgIndex = args.findIndex((arg) => arg === "--port");
  const hostArgIndex = args.findIndex((arg) => arg === "--host");

  const portArgValue = portArgIndex !== -1 ? args[portArgIndex + 1] : undefined;
  const hostArgValue = hostArgIndex !== -1 ? args[hostArgIndex + 1] : undefined;

  const PORT = Number(process.env.PORT || portArgValue || 3000);
  const HOST = process.env.HOST || hostArgValue || "0.0.0.0";

  // JSON middleware
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}`);
  });
}

startServer();
