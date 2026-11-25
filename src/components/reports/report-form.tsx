"use client";

import Link from "next/link";
import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { submitReport } from "@/app/(app)/lapor/actions";
import {
  INITIAL_REPORT_STATE,
  type ReportActionState,
} from "@/lib/reports/state";
import type { ReportField } from "@/lib/reports/schema";
import { TurnstileWidget } from "./turnstile-widget";

export type ServiceOption = {
  slug: string;
  name: string;
  feeLabels: readonly string[];
};
export type OfficeOption = { id: string; name: string };

type Props = {
  services: readonly ServiceOption[];
  officesByService: Readonly<Record<string, readonly OfficeOption[]>>;
  initialServiceSlug: string;
  minDate: string;
  maxDate: string;
  turnstileSiteKey: string;
};

const CONTROL =
  "h-11 w-full min-w-0 rounded-md border border-app-border-control bg-white px-3 text-base app:text-body-sm text-app-text placeholder:text-app-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-app-primary aria-[invalid=true]:border-danger";

function officePlaceholder(serviceSlug: string, officeCount: number): string {
  if (serviceSlug === "") return "Pilih layanan dulu";
  if (officeCount === 0) return "Belum ada kantor untuk layanan ini";
  return "Pilih kantor";
}

function describedBy(id: string, hasHint: boolean, hasError: boolean) {
  return (
    [hasHint ? `${id}-hint` : null, hasError ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-app-text">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs leading-[1.45] text-app-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ReportForm({
  services,
  officesByService,
  initialServiceSlug,
  minDate,
  maxDate,
  turnstileSiteKey,
}: Props) {
  const [state, formAction, pending] = useActionState<
    ReportActionState,
    FormData
  >(submitReport, INITIAL_REPORT_STATE);
  const [, startTransition] = useTransition();
  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug);
  const [localError, setLocalError] = useState<string | null>(null);

  const captchaTokenRef = useRef<string | null>(null);
  const submissionKeyRef = useRef<string | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  const handleToken = useCallback((token: string | null) => {
    captchaTokenRef.current = token;
  }, []);

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  const service = services.find((item) => item.slug === serviceSlug);
  const offices = officesByService[serviceSlug] ?? [];
  const fieldErrors: Partial<Record<ReportField, string>> =
    state.status === "error" ? state.fieldErrors : {};
  const summaryMessage =
    localError ?? (state.status === "error" ? state.message : null);

  // Dikirim lewat onSubmit, bukan prop action, supaya React tidak mengosongkan
  // isian saat server menolak.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const needsCaptcha = turnstileSiteKey !== "";
    if (needsCaptcha && !captchaTokenRef.current) {
      setLocalError("Selesaikan verifikasi anti-spam dulu.");
      summaryRef.current?.focus();
      return;
    }
    setLocalError(null);

    const formData = new FormData(event.currentTarget);
    submissionKeyRef.current ??= crypto.randomUUID();
    formData.set("submissionKey", submissionKeyRef.current);
    formData.set("turnstileToken", captchaTokenRef.current ?? "");
    startTransition(() => {
      formAction(formData);
    });
  }

  if (state.status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-card border border-app-border bg-white px-5 py-6 shadow-card outline-none"
      >
        <h2 className="text-[17px] font-semibold text-app-text">
          Terima kasih, laporanmu tercatat.
        </h2>
        <p className="mt-2 max-w-[520px] text-body-sm leading-[1.6] text-app-muted">
          Laporan dihitung bersama laporan lain untuk kantor dan layanan yang
          sama. Indeks baru tampil setelah jumlah laporannya cukup.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => window.location.assign("/lapor")}
            className="inline-flex min-h-11 items-center text-body-sm font-semibold text-app-primary underline-offset-2 hover:underline"
          >
            Kirim laporan lain
          </button>
          <Link
            href="/layanan"
            className="inline-flex min-h-11 items-center text-body-sm font-medium text-app-primary underline-offset-2 hover:underline"
          >
            Lihat daftar layanan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={pending}
      className="rounded-card border border-app-border bg-white px-5 py-5 shadow-card"
    >
      {summaryMessage ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-4 rounded-md border border-danger-border bg-danger-bg px-3 py-2.5 text-body-sm text-danger outline-none"
        >
          <p className="font-semibold">{summaryMessage}</p>
          {Object.keys(fieldErrors).length > 0 ? (
            <ul className="mt-1 list-disc pl-4 text-xs">
              {Object.values(fieldErrors).map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 app:grid-cols-2">
        <Field id="serviceSlug" label="Layanan" error={fieldErrors.serviceSlug}>
          <select
            id="serviceSlug"
            name="serviceSlug"
            required
            value={serviceSlug}
            onChange={(event) => setServiceSlug(event.target.value)}
            aria-invalid={fieldErrors.serviceSlug ? true : undefined}
            aria-describedby={describedBy(
              "serviceSlug",
              false,
              Boolean(fieldErrors.serviceSlug),
            )}
            className={CONTROL}
          >
            <option value="">Pilih layanan</option>
            {services.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="officeId"
          label="Kantor tempat mengurus"
          error={fieldErrors.officeId}
        >
          <select
            key={serviceSlug}
            id="officeId"
            name="officeId"
            required
            defaultValue=""
            aria-invalid={fieldErrors.officeId ? true : undefined}
            aria-describedby={describedBy(
              "officeId",
              false,
              Boolean(fieldErrors.officeId),
            )}
            className={CONTROL}
          >
            <option value="">
              {officePlaceholder(serviceSlug, offices.length)}
            </option>
            {offices.map((office) => (
              <option key={office.id} value={office.id}>
                {office.name}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="feeVariant"
          label="Jenis biaya"
          error={fieldErrors.feeVariant}
        >
          <select
            key={serviceSlug}
            id="feeVariant"
            name="feeVariant"
            required
            defaultValue={
              service?.feeLabels.length === 1 ? service.feeLabels[0] : ""
            }
            aria-invalid={fieldErrors.feeVariant ? true : undefined}
            aria-describedby={describedBy(
              "feeVariant",
              false,
              Boolean(fieldErrors.feeVariant),
            )}
            className={CONTROL}
          >
            <option value="">
              {serviceSlug === "" ? "Pilih layanan dulu" : "Pilih jenis biaya"}
            </option>
            {service?.feeLabels.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="experiencedOn"
          label="Tanggal mengurus"
          hint="Dalam 365 hari terakhir."
          error={fieldErrors.experiencedOn}
        >
          <input
            id="experiencedOn"
            name="experiencedOn"
            type="date"
            required
            min={minDate}
            max={maxDate}
            aria-invalid={fieldErrors.experiencedOn ? true : undefined}
            aria-describedby={describedBy(
              "experiencedOn",
              true,
              Boolean(fieldErrors.experiencedOn),
            )}
            className={CONTROL}
          />
        </Field>

        <Field
          id="paidAmount"
          label="Biaya yang kamu bayar (rupiah)"
          hint="Total uang yang kamu keluarkan untuk layanan ini, termasuk yang di luar tarif resmi. Isi 0 bila tidak membayar."
          error={fieldErrors.paidAmountIdr}
        >
          <input
            id="paidAmount"
            name="paidAmount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            required
            placeholder="0"
            aria-invalid={fieldErrors.paidAmountIdr ? true : undefined}
            aria-describedby={describedBy(
              "paidAmount",
              true,
              Boolean(fieldErrors.paidAmountIdr),
            )}
            className={CONTROL}
          />
        </Field>

        <Field
          id="durationValue"
          label="Lama proses"
          hint="Dihitung dari mulai mendaftar sampai dokumen selesai atau diterima."
          error={fieldErrors.durationMinutes}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-2">
            <input
              id="durationValue"
              name="durationValue"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              required
              placeholder="0"
              aria-invalid={fieldErrors.durationMinutes ? true : undefined}
              aria-describedby={describedBy(
                "durationValue",
                true,
                Boolean(fieldErrors.durationMinutes),
              )}
              className={CONTROL}
            />
            <select
              name="durationUnit"
              aria-label="Satuan lama proses"
              defaultValue="jam"
              className={CONTROL}
            >
              <option value="menit">menit</option>
              <option value="jam">jam</option>
              <option value="hari">hari</option>
            </select>
          </div>
        </Field>
      </div>

      {turnstileSiteKey !== "" ? (
        <div className="mt-5">
          <TurnstileWidget
            siteKey={turnstileSiteKey}
            resetSignal={state}
            onToken={handleToken}
          />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="submit"
          aria-disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-app-primary px-5 text-body-sm font-semibold text-white transition-colors duration-150 hover:bg-app-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary aria-disabled:opacity-70"
        >
          {pending ? "Mengirim..." : "Kirim laporan"}
        </button>
        <p className="max-w-[460px] text-xs leading-[1.5] text-app-muted">
          Tanpa akun dan tanpa nama. Yang disimpan hanya kantor, layanan, biaya,
          lama proses, dan tanggal mengurus. Jangan menulis data pribadi di mana
          pun di form ini.
        </p>
      </div>
    </form>
  );
}
