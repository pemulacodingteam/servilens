"use client";

import Link from "next/link";
import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { submitReport } from "@/app/(app)/lapor/actions";
import {
  APP_CARD,
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  FIELD_CONTROL,
  LINK_TEXT,
} from "@/components/app/styles";
import {
  hasAnyValue,
  initialValues,
  withService,
  EMPTY_VALUES,
  type DraftContext,
  type ReportValues,
} from "@/lib/reports/draft";
import { clearDraft, loadDraft, saveDraft } from "@/lib/reports/draft-storage";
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
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-app-text">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs leading-normal text-app-muted">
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

const subscribeNever = () => () => {};

// Draf dibaca setelah hidrasi supaya HTML server dan render pertama di browser
// sama persis. Begitu hidrasi selesai, isi form dibangun ulang sekali dengan
// draf yang tersimpan (lewat key).
export function ReportForm(props: Props) {
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return (
    <ReportFormBody
      key={hydrated ? "client" : "server"}
      restore={hydrated}
      {...props}
    />
  );
}

type Initial = {
  values: ReportValues;
  submissionKey: string | null;
  restored: boolean;
};

function buildInitial(props: Props, restore: boolean): Initial {
  const context: DraftContext = {
    services: props.services,
    officesByService: props.officesByService,
    minDate: props.minDate,
    maxDate: props.maxDate,
  };
  const fresh = initialValues(props.initialServiceSlug, props.services);
  const draft = restore ? loadDraft(context) : null;
  if (draft === null) {
    return { values: fresh, submissionKey: null, restored: false };
  }

  // Layanan dari alamat (?layanan=) menang atas draf. Isian yang tidak
  // bergantung pada layanan (tanggal, biaya, lama proses) tetap dipakai.
  const wantsOtherService =
    props.initialServiceSlug !== "" &&
    props.initialServiceSlug !== draft.values.serviceSlug;
  const values = wantsOtherService
    ? withService(draft.values, props.initialServiceSlug, props.services)
    : draft.values;
  return { values, submissionKey: draft.submissionKey, restored: true };
}

type BodyProps = Props & { restore: boolean };

function ReportFormBody({
  restore,
  services,
  officesByService,
  initialServiceSlug,
  minDate,
  maxDate,
  turnstileSiteKey,
}: BodyProps) {
  const [state, formAction, pending] = useActionState<
    ReportActionState,
    FormData
  >(submitReport, INITIAL_REPORT_STATE);
  const [, startTransition] = useTransition();
  const [initial] = useState(() =>
    buildInitial(
      {
        services,
        officesByService,
        initialServiceSlug,
        minDate,
        maxDate,
        turnstileSiteKey,
      },
      restore,
    ),
  );
  const [values, setValues] = useState<ReportValues>(initial.values);
  const [showRestored, setShowRestored] = useState(initial.restored);
  const [localError, setLocalError] = useState<string | null>(null);

  const captchaTokenRef = useRef<string | null>(null);
  const submissionKeyRef = useRef<string | null>(initial.submissionKey);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  const handleToken = useCallback((token: string | null) => {
    captchaTokenRef.current = token;
  }, []);

  const succeeded = state.status === "success";

  // Setiap perubahan langsung disimpan (isinya hanya beberapa kolom kecil).
  // Sebelum hidrasi (restore false) tidak menyimpan, supaya form kosong di
  // render pertama tidak menimpa draf yang belum sempat dibaca.
  useEffect(() => {
    if (!restore || succeeded) return;
    saveDraft(values, submissionKeyRef.current);
  }, [restore, succeeded, values]);

  // Laporan sudah tercatat, draf tidak boleh muncul lagi di form berikutnya.
  useEffect(() => {
    if (succeeded) clearDraft();
  }, [succeeded]);

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  const service = services.find((item) => item.slug === values.serviceSlug);
  const offices = officesByService[values.serviceSlug] ?? [];
  const fieldErrors: Partial<Record<ReportField, string>> =
    state.status === "error" ? state.fieldErrors : {};
  const summaryMessage =
    localError ?? (state.status === "error" ? state.message : null);
  const dirty = hasAnyValue(values);

  function setField(name: keyof ReportValues, value: string) {
    setShowRestored(false);
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  function setService(serviceSlug: string) {
    setShowRestored(false);
    setValues((previous) => withService(previous, serviceSlug, services));
  }

  function resetDraft() {
    clearDraft();
    submissionKeyRef.current = null;
    setShowRestored(false);
    setLocalError(null);
    setValues(withService(EMPTY_VALUES, "", services));
  }

  // Dikirim lewat onSubmit, bukan prop action, supaya React tidak mengosongkan
  // isian saat server menolak.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const needsCaptcha = turnstileSiteKey !== "";
    if (needsCaptcha && !captchaTokenRef.current) {
      setLocalError("Selesaikan pemeriksaan \"bukan robot\" dulu.");
      summaryRef.current?.focus();
      return;
    }
    setLocalError(null);

    const formData = new FormData(event.currentTarget);
    submissionKeyRef.current ??= crypto.randomUUID();
    // Kunci ikut disimpan: bila jawaban server hilang lalu halaman dimuat
    // ulang, kirim ulang memakai kunci yang sama tidak membuat laporan ganda.
    saveDraft(values, submissionKeyRef.current);
    formData.set("submissionKey", submissionKeyRef.current);
    formData.set("turnstileToken", captchaTokenRef.current ?? "");
    startTransition(() => {
      formAction(formData);
    });
  }

  if (succeeded) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className={`${APP_CARD} p-4 outline-none app:p-6`}
      >
        <h2 className="text-lg font-semibold text-app-text">
          Terima kasih, laporanmu tercatat.
        </h2>
        <p className="mt-2 max-w-[520px] text-sm leading-relaxed text-app-muted">
          {state.held
            ? "Laporan yang tidak biasa (angkanya sangat tinggi atau masuk bersamaan dalam jumlah banyak) diperiksa pengelola dulu sebelum dihitung di indeks. Ini langkah rutin untuk menjaga data tetap bisa dipercaya, bukan tanda laporanmu salah."
            : "Laporan dihitung bersama laporan lain untuk kantor dan layanan yang sama. Indeks baru tampil setelah jumlah laporannya cukup."}
        </p>
        <div className="mt-4 flex flex-col gap-3 app:flex-row app:flex-wrap">
          <button
            type="button"
            onClick={() => window.location.assign("/lapor")}
            className={BUTTON_PRIMARY}
          >
            Kirim laporan lain
          </button>
          <Link href="/layanan" className={LINK_TEXT}>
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
      className={`${APP_CARD} p-4 app:p-6`}
    >
      {summaryMessage ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-4 rounded-field border border-danger-border bg-danger-bg p-3 text-sm text-danger outline-none"
        >
          <p className="font-semibold">{summaryMessage}</p>
          {Object.keys(fieldErrors).length > 0 ? (
            <ul className="mt-2 list-disc pl-4 text-xs">
              {Object.values(fieldErrors).map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 app:grid-cols-2 app:gap-x-6">
        <Field id="serviceSlug" label="Layanan" error={fieldErrors.serviceSlug}>
          <select
            id="serviceSlug"
            name="serviceSlug"
            required
            value={values.serviceSlug}
            onChange={(event) => setService(event.target.value)}
            aria-invalid={fieldErrors.serviceSlug ? true : undefined}
            aria-describedby={describedBy(
              "serviceSlug",
              false,
              Boolean(fieldErrors.serviceSlug),
            )}
            className={FIELD_CONTROL}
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
            id="officeId"
            name="officeId"
            required
            value={values.officeId}
            onChange={(event) => setField("officeId", event.target.value)}
            aria-invalid={fieldErrors.officeId ? true : undefined}
            aria-describedby={describedBy(
              "officeId",
              false,
              Boolean(fieldErrors.officeId),
            )}
            className={FIELD_CONTROL}
          >
            <option value="">
              {officePlaceholder(values.serviceSlug, offices.length)}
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
          label="Keperluan"
          error={fieldErrors.feeVariant}
        >
          <select
            id="feeVariant"
            name="feeVariant"
            required
            value={values.feeVariant}
            onChange={(event) => setField("feeVariant", event.target.value)}
            aria-invalid={fieldErrors.feeVariant ? true : undefined}
            aria-describedby={describedBy(
              "feeVariant",
              false,
              Boolean(fieldErrors.feeVariant),
            )}
            className={FIELD_CONTROL}
          >
            <option value="">
              {values.serviceSlug === ""
                ? "Pilih layanan dulu"
                : "Pilih keperluan"}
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
            value={values.experiencedOn}
            onChange={(event) => setField("experiencedOn", event.target.value)}
            aria-invalid={fieldErrors.experiencedOn ? true : undefined}
            aria-describedby={describedBy(
              "experiencedOn",
              true,
              Boolean(fieldErrors.experiencedOn),
            )}
            className={FIELD_CONTROL}
          />
        </Field>

        <Field
          id="paidAmount"
          label="Biaya yang kamu bayar (rupiah)"
          hint="Total yang kamu keluarkan, termasuk di luar tarif resmi. Isi 0 bila tidak membayar."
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
            value={values.paidAmount}
            onChange={(event) => setField("paidAmount", event.target.value)}
            aria-invalid={fieldErrors.paidAmountIdr ? true : undefined}
            aria-describedby={describedBy(
              "paidAmount",
              true,
              Boolean(fieldErrors.paidAmountIdr),
            )}
            className={FIELD_CONTROL}
          />
        </Field>

        <Field
          id="durationValue"
          label="Lama proses"
          hint="Dihitung dari mulai mendaftar sampai dokumen selesai atau diterima."
          error={fieldErrors.durationMinutes}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-2">
            <input
              id="durationValue"
              name="durationValue"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              required
              placeholder="0"
              value={values.durationValue}
              onChange={(event) =>
                setField("durationValue", event.target.value)
              }
              aria-invalid={fieldErrors.durationMinutes ? true : undefined}
              aria-describedby={describedBy(
                "durationValue",
                true,
                Boolean(fieldErrors.durationMinutes),
              )}
              className={FIELD_CONTROL}
            />
            <select
              name="durationUnit"
              aria-label="Satuan lama proses"
              value={values.durationUnit}
              onChange={(event) => setField("durationUnit", event.target.value)}
              className={FIELD_CONTROL}
            >
              <option value="menit">menit</option>
              <option value="jam">jam</option>
              <option value="hari">hari</option>
            </select>
          </div>
        </Field>
      </div>

      {turnstileSiteKey !== "" ? (
        <div className="mt-6">
          <TurnstileWidget
            siteKey={turnstileSiteKey}
            resetSignal={state}
            onToken={handleToken}
          />
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 app:flex-row app:items-center">
        <button
          type="submit"
          aria-disabled={pending}
          className={`${BUTTON_PRIMARY} w-full app:w-auto app:min-w-40`}
        >
          {pending ? "Mengirim..." : "Kirim laporan"}
        </button>
        {dirty ? (
          <button
            type="button"
            onClick={resetDraft}
            className={`${BUTTON_SECONDARY} w-full app:w-auto`}
          >
            Kosongkan isian
          </button>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-app-border-subtle pt-4">
        <p
          aria-live="polite"
          className="text-xs leading-normal text-app-text-2"
        >
          {showRestored
            ? "Isian terakhirmu dipulihkan dari perangkat ini."
            : "Isian tersimpan otomatis di perangkat ini sampai laporan terkirim."}
        </p>
        <p className="max-w-[560px] text-xs leading-normal text-app-muted">
          Tanpa akun dan tanpa nama. Yang disimpan hanya kantor, layanan, biaya,
          lama proses, dan tanggal mengurus. Jangan menulis data pribadi di mana
          pun di form ini.
        </p>
      </div>
    </form>
  );
}
