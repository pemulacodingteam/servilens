import type { StatRow } from "./schema";

// Indeks Kejernihan = persen laporan yang membayar tidak lebih dari tarif
// resmi. Batas pita adalah keputusan editorial, bukan standar baku.
export type ClarityBand = "jernih" | "agak-keruh" | "keruh";

export const BAND_LABEL: Record<ClarityBand, string> = {
  jernih: "Jernih",
  "agak-keruh": "Agak keruh",
  keruh: "Keruh",
};

export const BAND_ORDER: readonly ClarityBand[] = [
  "jernih",
  "agak-keruh",
  "keruh",
];

export function clarityScore(
  compliantCount: number,
  totalCount: number,
): number | null {
  if (totalCount <= 0) return null;
  return Math.round((100 * compliantCount) / totalCount);
}

export function clarityBand(score: number): ClarityBand {
  if (score >= 90) return "jernih";
  if (score >= 70) return "agak-keruh";
  return "keruh";
}

export type OverallStats = {
  score: number;
  band: ClarityBand;
  reportCount: number;
  compliantCount: number;
  overCount: number;
};

// Skor gabungan semua kantor yang sudah terukur, berbobot jumlah laporan.
// Null bila belum ada laporan terhitung.
export function summarizeOffices(
  offices: readonly OfficeStats[],
): OverallStats | null {
  const reportCount = sum(offices.map((office) => office.reportCount));
  const overCount = sum(
    offices.flatMap((office) =>
      office.groups.map((group) => group.overOfficialCount),
    ),
  );
  const score = clarityScore(reportCount - overCount, reportCount);
  if (score === null) return null;
  return {
    score,
    band: clarityBand(score),
    reportCount,
    compliantCount: reportCount - overCount,
    overCount,
  };
}

export type GroupStat = {
  serviceSlug: string;
  serviceName: string;
  feeVariant: string;
  officialFeeIdr: number;
  reportCount: number;
  overOfficialCount: number;
  medianPaidIdr: number;
  medianDurationMinutes: number;
  score: number;
};

export type OfficeStats = {
  officeId: string;
  officeName: string;
  score: number;
  band: ClarityBand;
  reportCount: number;
  groups: GroupStat[];
};

type BuildInput = {
  rows: readonly StatRow[];
  officeNames: Readonly<Record<string, string>>;
  serviceNames: Readonly<Record<string, string>>;
};

// Skor kantor dihitung dari seluruh laporan di semua kelompoknya, jadi
// kelompok dengan laporan lebih banyak berbobot lebih besar.
export function buildOfficeStats({
  rows,
  officeNames,
  serviceNames,
}: BuildInput): OfficeStats[] {
  const byOffice = new Map<string, StatRow[]>();
  for (const row of rows) {
    if (!(row.office_id in officeNames)) continue;
    const list = byOffice.get(row.office_id) ?? [];
    list.push(row);
    byOffice.set(row.office_id, list);
  }

  const offices: OfficeStats[] = [];
  for (const [officeId, officeRows] of byOffice) {
    const reportCount = sum(officeRows.map((row) => row.report_count));
    const overCount = sum(officeRows.map((row) => row.over_official_count));
    const score = clarityScore(reportCount - overCount, reportCount);
    if (score === null) continue;

    const groups = officeRows
      .map((row): GroupStat => {
        const groupScore = clarityScore(
          row.report_count - row.over_official_count,
          row.report_count,
        );
        return {
          serviceSlug: row.service_slug,
          serviceName: serviceNames[row.service_slug] ?? row.service_slug,
          feeVariant: row.fee_variant,
          officialFeeIdr: row.official_fee_idr,
          reportCount: row.report_count,
          overOfficialCount: row.over_official_count,
          medianPaidIdr: row.median_paid_idr,
          medianDurationMinutes: row.median_duration_minutes,
          score: groupScore ?? 0,
        };
      })
      .sort(
        (a, b) =>
          a.serviceName.localeCompare(b.serviceName, "id") ||
          a.feeVariant.localeCompare(b.feeVariant, "id"),
      );

    offices.push({
      officeId,
      officeName: officeNames[officeId] ?? officeId,
      score,
      band: clarityBand(score),
      reportCount,
      groups,
    });
  }

  return offices.sort(
    (a, b) =>
      b.score - a.score || a.officeName.localeCompare(b.officeName, "id"),
  );
}

export type BandCount = { band: ClarityBand; count: number };

// Semua pita selalu ada dalam hasil, termasuk yang berjumlah 0, supaya
// urutan dan rincian legenda tidak berubah-ubah antar data.
export function countByBand(offices: readonly OfficeStats[]): BandCount[] {
  return BAND_ORDER.map((band) => ({
    band,
    count: offices.filter((office) => office.band === band).length,
  }));
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
