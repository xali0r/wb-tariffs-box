import { google } from "googleapis";
import { ENV } from "../utils/env.js";
import { logger } from "../utils/logger.js";

function getAuth() {
  if (ENV.google.credsFile) {
    return new google.auth.GoogleAuth({
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      keyFile: ENV.google.credsFile
    });
  }
  if (ENV.google.clientEmail && ENV.google.privateKey) {
    return new google.auth.JWT({
      email: ENV.google.clientEmail,
      key: ENV.google.privateKey.replace(/\\n/g, '\n'),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });
  }
  throw new Error("Google credentials are not configured");
}

export type SheetRow = (string | number | null)[];

export async function writeTariffsToSheets(header: string[], rows: SheetRow[]) {
  if (ENV.google.spreadsheets.length === 0) {
    logger.warn("No GOOGLE_SHEETS_IDS provided — skipping Sheets update");
    return;
  }
  const auth = await getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const data = [header, ...rows];
  for (const id of ENV.google.spreadsheets) {
    const range = `${ENV.google.sheetName}!A1:Z10000`;
    await sheets.spreadsheets.values.clear({ spreadsheetId: id, range });
    await sheets.spreadsheets.values.update({
      spreadsheetId: id,
      range: `${ENV.google.sheetName}!A1`,
      valueInputOption: "RAW",
      requestBody: { values: data }
    });
  }
}