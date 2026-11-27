import { z } from "zod";

export const PAGE_SIZE = 25;
export const MAX_PAGE = 10_000;

export const STATUS_FILTERS = [
  "semua",
  "pending",
  "approved",
  "rejected",
] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export type ListParams = { status: StatusFilter; page: number };

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// Parameter dari URL tidak tepercaya. Nilai aneh jatuh ke bawaan, bukan galat.
export function parseListParams(raw: {
  status?: string | string[];
  halaman?: string | string[];
}): ListParams {
  const status = first(raw.status);
  const page = Number(first(raw.halaman));
  return {
    status: STATUS_FILTERS.find((item) => item === status) ?? "semua",
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  };
}

export const ModerationInputSchema = z.object({
  reportId: z.uuid(),
  status: z.enum(["approved", "rejected"]),
});

export const OfficeToggleInputSchema = z.object({
  officeId: z.uuid(),
  active: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export const LoginInputSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
});

export type AdminActionState =
  | { status: "idle" }
  | { status: "done" }
  | { status: "error"; message: string };

export const INITIAL_ADMIN_ACTION_STATE: AdminActionState = { status: "idle" };

export type LoginState =
  { status: "idle" } | { status: "error"; message: string };

export const INITIAL_LOGIN_STATE: LoginState = { status: "idle" };
