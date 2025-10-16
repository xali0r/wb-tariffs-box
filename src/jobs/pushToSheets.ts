import { ENV } from "../utils/env.js";
import { logger } from "../utils/logger.js";
import { getRowsForSheets } from "../services/tariffsRepo.js";
import { writeTariffsToSheets } from "../services/sheets.js";

export async function jobPushToSheets() {
  const forDate = ENV.wbDate && ENV.wbDate.trim() !== ""
    ? ENV.wbDate
    : new Date().toISOString().slice(0, 10);

  const rows = await getRowsForSheets(forDate, ENV.sortCoefField);
  const header = [
    "for_date",
    "warehouseName",
    "geoName",
    "boxDeliveryBase",
    "boxDeliveryCoefExpr",
    "boxDeliveryLiter",
    "boxDeliveryMarketplaceBase",
    "boxDeliveryMarketplaceCoefExpr",
    "boxDeliveryMarketplaceLiter",
    "boxStorageBase",
    "boxStorageCoefExpr",
    "boxStorageLiter"
  ];

  const body = rows.map((r) => [
    r.for_date,
    r.warehouseName,
    r.geoName,
    r.boxDeliveryBase,
    r.boxDeliveryCoefExpr,
    r.boxDeliveryLiter,
    r.boxDeliveryMarketplaceBase,
    r.boxDeliveryMarketplaceCoefExpr,
    r.boxDeliveryMarketplaceLiter,
    r.boxStorageBase,
    r.boxStorageCoefExpr,
    r.boxStorageLiter
  ]);

  await writeTariffsToSheets(header, body);
  logger.info({ forDate, rows: rows.length }, "Pushed tariffs to Google Sheets");
}