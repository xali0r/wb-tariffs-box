import pino from "pino";
import { ENV } from "./env.js";
export const logger = pino({ level: ENV.logLevel });