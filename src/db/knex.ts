import knex from "knex";
import { ENV } from "../utils/env.js";

export const db = knex({
  client: "pg",
  connection: ENV.databaseUrl,
  pool: { min: 2, max: 10 }
});