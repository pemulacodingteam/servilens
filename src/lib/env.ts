import "server-only";
import {
  parseAuthEnv,
  parseServerEnv,
  type AuthEnv,
  type ServerEnv,
} from "./env-parse";

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env);
}

export function getAuthEnv(): AuthEnv {
  return parseAuthEnv(process.env);
}
