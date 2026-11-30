"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { FIELD_CONTROL, LINK_TEXT } from "@/components/app/styles";
import { Check, InfoIcon } from "@/components/ui/icons";
import { formatFee, formatRupiah } from "@/lib/format";
import { checkCost, type CostCheckResult } from "@/lib/services/cost-check";

type Props = {
  serviceSlug: string;
  fees: readonly { label: string; amountIdr: number }[];
  // Hanya nama biaya di luar tarif resmi, untuk penjelasan selisih.
  otherCosts: readonly string[];
};

const LABEL = "text-sm font-semibold text-app-text";
const HINT = "text-xs leading-normal text-app-muted";

// Seluruh perhitungan terjadi di browser. Angka yang diketik tidak dikirim dan
// tidak disimpan, jadi tidak perlu akun, Turnstile, atau izin apa pun.
export function CostChecker({ serviceSlug, fees, otherCosts }: Props) {
  const uid = useId();
  const variantId = `${uid}-variant`;
  const paidId = `${uid}-paid`;
  const hintId = `${uid}-hint`;
  const resultId = `${uid}-result`;

  const [variant, setVariant] = useState(
    fees.length === 1 ? (fees[0]?.label ?? "") : "",
  );
  const [paid, setPaid] = useState("");

  const fee = fees.find((item) => item.label === variant);
  const result = fee ? checkCost(paid, fee.amountIdr) : null;
  const needsVariant = !fee && paid.trim() !== "";
  const hasError = result?.kind === "invalid";

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-app-text-2">
        Tulis biaya yang diminta petugas, lalu lihat apakah masih sesuai tarif
        resmi.
      </p>

      <div className="grid gap-4 app:grid-cols-2 app:gap-x-6">
        {fees.length > 1 ? (
          <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor={variantId} className={LABEL}>
              Keperluan
            </label>
            <select
              id={variantId}
              value={variant}
              onChange={(event) => setVariant(event.target.value)}
              className={FIELD_CONTROL}
            >
              <option value="">Pilih keperluan</option>
              {fees.map((item) => (
                <option key={item.label} value={item.label}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={paidId} className={LABEL}>
            Biaya yang diminta (rupiah)
          </label>
          <input
            id={paidId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Contoh: 150000"
            value={paid}
            onChange={(event) => setPaid(event.target.value)}
            aria-invalid={hasError ? true : undefined}
            aria-describedby={hasError ? `${hintId} ${resultId}` : hintId}
            className={FIELD_CONTROL}
          />
          <p id={hintId} className={HINT}>
            Boleh ditulis 150000 atau 150.000. Angka ini hanya dihitung di
            perangkatmu dan tidak disimpan.
          </p>
        </div>
      </div>

      <div id={resultId} role="status" aria-live="polite">
        {needsVariant ? (
          <p className={HINT}>Pilih keperluan dulu supaya bisa dibandingkan.</p>
        ) : null}
        {fee && result ? (
          <Verdict
            result={result}
            feeLabel={fee.label}
            serviceSlug={serviceSlug}
            otherCosts={otherCosts}
          />
        ) : null}
      </div>
    </div>
  );
}

type VerdictProps = {
  result: CostCheckResult;
  feeLabel: string;
  serviceSlug: string;
  otherCosts: readonly string[];
};

function Verdict({ result, feeLabel, serviceSlug, otherCosts }: VerdictProps) {
  if (result.kind === "empty") return null;

  if (result.kind === "invalid") {
    return (
      <p className="text-xs font-medium text-danger">
        {result.reason === "too-large"
          ? "Angkanya terlalu besar untuk layanan ini. Coba cek lagi."
          : "Tulis dengan angka rupiah saja, misalnya 150000 atau 150.000."}
      </p>
    );
  }

  const comparison = `Tarif resmi ${feeLabel}: ${formatFee(result.officialIdr)}. Yang diminta: ${formatRupiah(result.paidIdr)}.`;

  if (result.kind === "within") {
    return (
      <div className="flex items-start gap-3 rounded-field bg-app-success-bg p-4 text-app-success-text">
        <span aria-hidden="true" className="mt-1 shrink-0">
          <Check size={14} strokeWidth={3} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Tidak lebih dari tarif resmi</p>
          <p className="mt-1 text-xs leading-relaxed">{comparison}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-field bg-warn-bg p-4 text-warn-strong">
      <span aria-hidden="true" className="mt-1 shrink-0">
        <InfoIcon size={14} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          Lebih tinggi {formatRupiah(result.excessIdr)} dari tarif resmi
        </p>
        <p className="mt-1 text-xs leading-relaxed">{comparison}</p>
        {result.officialIdr === 0 ? (
          <p className="mt-3 text-xs leading-relaxed">
            Menurut sumber di halaman ini, pengurusan ini tidak dipungut biaya.
            Kalau kamu diminta membayar, kamu berhak menanyakan dasarnya.
          </p>
        ) : (
          <>
            <p className="mt-3 text-xs leading-relaxed">
              Selisih belum tentu pelanggaran. Bisa jadi ada biaya sah di luar
              tarif resmi
              {otherCosts.length > 0 ? ", misalnya:" : "."} Kalau tidak ada
              penjelasan yang cocok, kamu berhak menanyakan dasar biayanya.
            </p>
            {otherCosts.length > 0 ? (
              <ul className="mt-2 list-disc pl-4 text-xs leading-relaxed">
                {otherCosts.map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            ) : null}
          </>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link
            href={`/lapor?layanan=${serviceSlug}`}
            className={LINK_TEXT}
          >
            Laporkan pengalamanmu
          </Link>
          <a href="#tindak-lanjut" className={LINK_TEXT}>
            Lihat ke mana bisa mengadu
          </a>
        </p>
      </div>
    </div>
  );
}
