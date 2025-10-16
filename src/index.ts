import express from "express";
import { initCron } from "./cron.js";
import { logger } from "./utils/logger.js";
import { jobFetchBoxTariffs } from "./jobs/fetchBoxTariffs.js";
import { jobPushToSheets } from "./jobs/pushToSheets.js";

const app = express();
const port = 3000;

app.get("/health", (_, res) => res.json({ ok: true }));
app.post("/run/fetch", async (_, res) => {
  try { await jobFetchBoxTariffs(); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ ok: false, error: String(e) }); }
});
app.post("/run/push", async (_, res) => {
  try { await jobPushToSheets(); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ ok: false, error: String(e) }); }
});

app.listen(port, () => {
  logger.info({ port }, "WB Tariffs service started");
  initCron();
});