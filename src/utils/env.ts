import * as dotenv from "dotenv";
dotenv.config();

function required(name: string): string {
  const v = process.env[name];
  if (!v || v.trim() === "") throw new Error(`Missing env: ${name}`);
  return v;
}

export const ENV = {
  databaseUrl: required("DATABASE_URL"),
  wbToken: required("WB_API_TOKEN"),
  wbDate: process.env.WB_TARIFFS_DATE, // optional; defaults to today UTC
  wbNumberLocale: process.env.WB_NUMBER_LOCALE ?? "ru",
  cronWbFetch: process.env.CRON_WB_FETCH ?? "0 * * * *",
  cronSheetsPush: process.env.CRON_SHEETS_PUSH ?? "15 * * * *",
  sortCoefField: process.env.SORT_COEF_FIELD ?? "boxStorageCoefExpr",
  google: {
    spreadsheets: (process.env.GOOGLE_SHEETS_IDS ?? "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    sheetName: process.env.GOOGLE_SHEETS_SHEET_NAME ?? "stocks_coefs",
    credsFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\n/g, "\n")
  },
  logLevel: process.env.LOG_LEVEL ?? "info",
};