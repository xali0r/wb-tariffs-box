import cron from "node-cron";
import { ENV } from "./utils/env.js";
import { logger } from "./utils/logger.js";
import { jobFetchBoxTariffs } from "./jobs/fetchBoxTariffs.js";
import { jobPushToSheets } from "./jobs/pushToSheets.js";

export function initCron() {
  cron.schedule(ENV.cronWbFetch, async () => {
    try {
      await jobFetchBoxTariffs();
    } catch (e: any) {
      logger.error(e, "jobFetchBoxTariffs failed");
    }
  });

  cron.schedule(ENV.cronSheetsPush, async () => {
    try {
      await jobPushToSheets();
    } catch (e: any) {
      logger.error(e, "jobPushToSheets failed");
    }
  });

  logger.info(
    { wb: ENV.cronWbFetch, sheets: ENV.cronSheetsPush },
    "Cron jobs scheduled"
  );
}