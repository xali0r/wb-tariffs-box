import axios from "axios";
import { z } from "zod";
import { ENV } from "../utils/env.js";
import { logger } from "../utils/logger.js";

const WarehouseItem = z.object({
  boxDeliveryBase: z.string().optional(),
  boxDeliveryCoefExpr: z.string().optional(),
  boxDeliveryLiter: z.string().optional(),

  boxDeliveryMarketplaceBase: z.string().optional(),
  boxDeliveryMarketplaceCoefExpr: z.string().optional(),
  boxDeliveryMarketplaceLiter: z.string().optional(),

  boxStorageBase: z.string().optional(),
  boxStorageCoefExpr: z.string().optional(),
  boxStorageLiter: z.string().optional(),

  geoName: z.string().optional(),
  warehouseName: z.string(),
});

const ResponseSchema = z.object({
  response: z.object({
    data: z.object({
      dtNextBox: z.string().optional(),
      dtTillMax: z.string().optional(),
      warehouseList: z.array(WarehouseItem),
    })
  })
});

function toNum(v?: string | null): number | null {
  if (!v) return null;
  const cleaned = v.replace(/\s+/g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export type BoxRow = {
  warehouseName: string;
  geoName: string | null;
  boxDeliveryBase: number | null;
  boxDeliveryCoefExpr: number | null;
  boxDeliveryLiter: number | null;
  boxDeliveryMarketplaceBase: number | null;
  boxDeliveryMarketplaceCoefExpr: number | null;
  boxDeliveryMarketplaceLiter: number | null;
  boxStorageBase: number | null;
  boxStorageCoefExpr: number | null;
  boxStorageLiter: number | null;
};

export async function fetchBoxTariffs(forDateISO?: string): Promise<{ raw: unknown; rows: BoxRow[] }> {
  const date = (forDateISO && forDateISO.trim() !== "") ? forDateISO : new Date().toISOString().slice(0, 10);

  const url = "https://common-api.wildberries.ru/api/v1/tariffs/box";
  const res = await axios.get(url, {
    headers: { Authorization: ENV.wbToken },
    params: { date }
  });

  const parsed = ResponseSchema.safeParse(res.data);
  if (!parsed.success) {
    logger.error({ err: parsed.error }, "WB schema validation failed");
    throw new Error("WB response schema mismatch");
    }

  const list = parsed.data.response.data.warehouseList;
  const rows: BoxRow[] = list.map((w) => ({
    warehouseName: w.warehouseName,
    geoName: w.geoName ?? null,

    boxDeliveryBase: toNum(w.boxDeliveryBase),
    boxDeliveryCoefExpr: toNum(w.boxDeliveryCoefExpr),
    boxDeliveryLiter: toNum(w.boxDeliveryLiter),

    boxDeliveryMarketplaceBase: toNum(w.boxDeliveryMarketplaceBase),
    boxDeliveryMarketplaceCoefExpr: toNum(w.boxDeliveryMarketplaceCoefExpr),
    boxDeliveryMarketplaceLiter: toNum(w.boxDeliveryMarketplaceLiter),

    boxStorageBase: toNum(w.boxStorageBase),
    boxStorageCoefExpr: toNum(w.boxStorageCoefExpr),
    boxStorageLiter: toNum(w.boxStorageLiter),
  }));

  return { raw: res.data, rows };
}