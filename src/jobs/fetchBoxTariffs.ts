import { ENV } from "../utils/env.js";
import { logger } from "../utils/logger.js";
import { fetchBoxTariffs } from "../services/wbClient.js";
import { saveRaw, upsertDailyRows } from "../services/tariffsRepo.js";

export async function jobFetchBoxTariffs() {
  const forDate = ENV.wbDate && ENV.wbDate.trim() !== ""
    ? ENV.wbDate
    : new Date().toISOString().slice(0, 10);

  const { raw, rows } = await fetchBoxTariffs(forDate);
  await saveRaw(forDate, raw);
  await upsertDailyRows(forDate, rows);
  logger.info({ forDate, count: rows.length }, "WB box tariffs fetched & upserted");
}