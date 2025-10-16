import { db } from "../db/knex.js";
import { BoxRow } from "./wbClient.js";

export async function saveRaw(forDate: string, payload: unknown) {
  await db("tariffs_box_raw").insert({
    for_date: forDate,
    payload
  });
}

export async function upsertDailyRows(forDate: string, rows: BoxRow[]) {
  if (rows.length === 0) return;

  const payload = rows.map((r) => ({
    for_date: forDate,
    warehouseName: r.warehouseName,
    geoName: r.geoName,

    boxDeliveryBase: r.boxDeliveryBase,
    boxDeliveryCoefExpr: r.boxDeliveryCoefExpr,
    boxDeliveryLiter: r.boxDeliveryLiter,

    boxDeliveryMarketplaceBase: r.boxDeliveryMarketplaceBase,
    boxDeliveryMarketplaceCoefExpr: r.boxDeliveryMarketplaceCoefExpr,
    boxDeliveryMarketplaceLiter: r.boxDeliveryMarketplaceLiter,

    boxStorageBase: r.boxStorageBase,
    boxStorageCoefExpr: r.boxStorageCoefExpr,
    boxStorageLiter: r.boxStorageLiter
  }));

  await db("box_tariffs_daily")
    .insert(payload)
    .onConflict(["for_date", "warehouseName"])
    .merge({
      geoName: db.raw('excluded."geoName"'),
      boxDeliveryBase: db.raw('excluded."boxDeliveryBase"'),
      boxDeliveryCoefExpr: db.raw('excluded."boxDeliveryCoefExpr"'),
      boxDeliveryLiter: db.raw('excluded."boxDeliveryLiter"'),

      boxDeliveryMarketplaceBase: db.raw('excluded."boxDeliveryMarketplaceBase"'),
      boxDeliveryMarketplaceCoefExpr: db.raw('excluded."boxDeliveryMarketplaceCoefExpr"'),
      boxDeliveryMarketplaceLiter: db.raw('excluded."boxDeliveryMarketplaceLiter"'),

      boxStorageBase: db.raw('excluded."boxStorageBase"'),
      boxStorageCoefExpr: db.raw('excluded."boxStorageCoefExpr"'),
      boxStorageLiter: db.raw('excluded."boxStorageLiter"'),
      updated_at: db.fn.now()
    });
}

export type TariffRowForSheets = {
  for_date: string;
  warehouseName: string;
  geoName: string | null;
  boxDeliveryBase: string | null;
  boxDeliveryCoefExpr: string | null;
  boxDeliveryLiter: string | null;
  boxDeliveryMarketplaceBase: string | null;
  boxDeliveryMarketplaceCoefExpr: string | null;
  boxDeliveryMarketplaceLiter: string | null;
  boxStorageBase: string | null;
  boxStorageCoefExpr: string | null;
  boxStorageLiter: string | null;
};

export async function getRowsForSheets(forDate: string, sortField: string): Promise<TariffRowForSheets[]> {
  const allowed = [
    "boxStorageCoefExpr",
    "boxDeliveryCoefExpr",
    "boxDeliveryMarketplaceCoefExpr"
  ];
  const field = allowed.includes(sortField) ? sortField : "boxStorageCoefExpr";

  const rows = await db("box_tariffs_daily")
    .select("*")
    .where({ for_date: forDate })
    .orderBy([{ column: field, order: "asc", nulls: "last" }, { column: "warehouseName", order: "asc" }]);

  return rows.map((r: any) => ({
    for_date: r.for_date.toISOString().slice(0, 10),
    warehouseName: r.warehouseName,
    geoName: r.geoName,
    boxDeliveryBase: r.boxDeliveryBase?.toString() ?? null,
    boxDeliveryCoefExpr: r.boxDeliveryCoefExpr?.toString() ?? null,
    boxDeliveryLiter: r.boxDeliveryLiter?.toString() ?? null,
    boxDeliveryMarketplaceBase: r.boxDeliveryMarketplaceBase?.toString() ?? null,
    boxDeliveryMarketplaceCoefExpr: r.boxDeliveryMarketplaceCoefExpr?.toString() ?? null,
    boxDeliveryMarketplaceLiter: r.boxDeliveryMarketplaceLiter?.toString() ?? null,
    boxStorageBase: r.boxStorageBase?.toString() ?? null,
    boxStorageCoefExpr: r.boxStorageCoefExpr?.toString() ?? null,
    boxStorageLiter: r.boxStorageLiter?.toString() ?? null,
  }));
}