import type { ReportField } from "./schema";

export type ReportActionState =
  | { status: "idle" }
  // held: laporan diterima tetapi ditahan untuk diperiksa sebelum dihitung.
  | { status: "success"; held: boolean }
  | {
      status: "error";
      message: string;
      fieldErrors: Partial<Record<ReportField, string>>;
    };

export const INITIAL_REPORT_STATE: ReportActionState = { status: "idle" };
