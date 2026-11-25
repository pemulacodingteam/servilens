import type { ReportField } from "./schema";

export type ReportActionState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      message: string;
      fieldErrors: Partial<Record<ReportField, string>>;
    };

export const INITIAL_REPORT_STATE: ReportActionState = { status: "idle" };
