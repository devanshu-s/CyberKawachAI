import express from "express";
import "dotenv/config";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import { BEAMIPlusPlusEngine } from "./src/server/services/BEAMIPlusPlusEngine";
import { Modality, BEAMIConfig } from "./src/shared/types";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  const beamiConfig: BEAMIConfig = {
    computeBudget: 100,
    escalationThreshold: 0.5,
    uncertaintyThreshold: 0.4,
    privacyMode: true,
    cloudEscalationEnabled: true
  };

  const engine = new BEAMIPlusPlusEngine(beamiConfig);

  // API Routes
  app.post("/api/scan", async (req, res) => {
    try {
      const { type, data, metadata } = req.body;
      const result = await engine.process({ type, data, metadata });
      res.json(result);
    } catch (error) {
      console.error("Scan error:", error);
      res.status(500).json({ error: "Failed to process scan" });
    }
  });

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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CyberKawach.AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
