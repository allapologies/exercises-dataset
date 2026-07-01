import cors from "cors";
import express, { Express } from "express";
import path from "node:path";
import fs from "node:fs";
import exercisesRouter from "./routes/exercises.routes";
import plansRouter from "./routes/plans.routes";
import scheduleRouter from "./routes/schedule.routes";

export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/api/exercises", exercisesRouter);
  app.use("/api/plans", plansRouter);
  app.use("/api/schedule", scheduleRouter);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV === "production") {
    const clientDist = path.resolve(__dirname, "../../client/dist");
    if (fs.existsSync(clientDist)) {
      app.use(express.static(clientDist));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(clientDist, "index.html"));
      });
    }
  }

  return app;
}
