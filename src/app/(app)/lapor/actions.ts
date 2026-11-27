"use server";

import { headers } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { todayInJakarta } from "@/lib/reports/dates";
import {
  formDataToReportInput,
  readTurnstileToken,
} from "@/lib/reports/form-data";
import { assessPlausibility } from "@/lib/reports/plausibility";
import {
  insertReport,
  ReportInsertError,
  type SubmitOutcome,
} from "@/lib/reports/repository";
import { getOfficialFeeIdr } from "@/lib/services/queries";
import { createReportInputSchema, toFieldErrors } from "@/lib/reports/schema";
import type { ReportActionState } from "@/lib/reports/state";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  consumeRateLimit,
  consumeReportQuota,
  hashClient,
  readClientIp,
  REPORT_GROUP_IP_RULE,
  reportGroupKeySource,
  resolveSalt,
} from "@/lib/security/rate-limit";
import { checkHuman } from "@/lib/turnstile";

const FOREIGN_KEY_VIOLATION = "23503";

function failure(
  message: string,
  fieldErrors: Extract<
    ReportActionState,
    { status: "error" }
  >["fieldErrors"] = {},
): ReportActionState {
  return { status: "error", message, fieldErrors };
}

// Urutan: validasi bentuk, pemeriksaan bukan robot, pembatas jumlah, lalu
// simpan. Angka yang tidak wajar ditahan (bukan ditolak) untuk diperiksa admin. Semua nilai
// dari browser dianggap tidak tepercaya dan divalidasi ulang di sini.
export async function submitReport(
  _previous: ReportActionState,
  formData: FormData,
): Promise<ReportActionState> {
  const parsed = createReportInputSchema(todayInJakarta(new Date())).safeParse(
    formDataToReportInput(formData),
  );
  if (!parsed.success) {
    return failure(
      "Periksa kembali isian yang ditandai.",
      toFieldErrors(parsed.error),
    );
  }

  const officialFeeIdr = getOfficialFeeIdr(
    parsed.data.serviceSlug,
    parsed.data.feeVariant,
  );
  if (officialFeeIdr === null) {
    return failure("Keperluan tidak dikenal.", {
      feeVariant: "Pilih keperluan.",
    });
  }

  let env;
  try {
    env = getServerEnv();
  } catch (error) {
    console.error("report.config_invalid", { message: String(error) });
    return failure("Pengiriman laporan belum siap. Coba lagi nanti.");
  }

  const human = await checkHuman({
    token: readTurnstileToken(formData),
    secret: env.TURNSTILE_SECRET_KEY,
    nodeEnv: process.env.NODE_ENV,
  });
  if (!human) {
    return failure(
      'Pemeriksaan "bukan robot" gagal. Selesaikan lalu kirim lagi.',
    );
  }

  const salt = resolveSalt(env.RATE_LIMIT_SALT, process.env.NODE_ENV);
  if (salt === null) {
    console.error("report.config_invalid", { message: "RATE_LIMIT_SALT" });
    return failure("Pengiriman laporan belum siap. Coba lagi nanti.");
  }

  const client = createAdminClient();
  const clientIp = readClientIp(await headers(), process.env.NODE_ENV);
  const ipHash = await hashClient(clientIp, salt);
  if (!(await consumeReportQuota(client, ipHash))) {
    return failure(
      "Terlalu banyak laporan dari jaringan ini. Coba lagi dalam satu jam.",
    );
  }

  const groupHash = await hashClient(
    reportGroupKeySource(clientIp, parsed.data),
    salt,
  );
  if (!(await consumeRateLimit(client, REPORT_GROUP_IP_RULE, groupHash))) {
    return failure(
      "Dari jaringan ini sudah ada beberapa laporan untuk layanan itu hari ini. Coba lagi besok.",
    );
  }

  const flags = assessPlausibility(parsed.data, officialFeeIdr);
  let outcome: SubmitOutcome;
  try {
    outcome = await insertReport(client, parsed.data, officialFeeIdr, flags);
  } catch (error) {
    const code = error instanceof ReportInsertError ? error.code : undefined;
    console.error("report.insert_failed", { code });
    if (code === FOREIGN_KEY_VIOLATION) {
      return failure("Kantor yang dipilih tidak melayani layanan ini.", {
        officeId: "Pilih kantor yang melayani layanan ini.",
      });
    }
    return failure("Laporan belum tersimpan. Coba kirim lagi.");
  }

  return { status: "success", held: outcome === "pending" };
}
