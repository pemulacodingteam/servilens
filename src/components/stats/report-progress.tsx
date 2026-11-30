import Link from "next/link";
import { APP_CARD, LINK_TEXT } from "@/components/app/styles";
import {
  STAGE_LABEL,
  type GroupProgress,
  type ProgressSummary,
} from "@/lib/stats/progress";

type Props = { progress: ProgressSummary };

const SEGMENT = "h-2 flex-1 rounded-full";

// Kombinasi kantor, layanan, dan keperluan yang sudah mulai terisi tetapi
// belum cukup untuk tampil di indeks. Hanya tahap kasar yang ditampilkan,
// tanpa jumlah. Tipe GroupProgress memang tidak memuat angka, jadi komponen
// ini tidak bisa membocorkannya. Segmen bilah dekoratif (aria-hidden), tahap
// yang sama ada sebagai teks.
export function ReportProgress({ progress }: Props) {
  const { items, totalGroups } = progress;
  if (items.length === 0) return null;
  const hidden = totalGroups - items.length;

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[560px] text-sm leading-relaxed text-app-muted">
        Satu layanan di satu kantor baru masuk indeks setelah laporannya cukup.
        Jumlah pastinya sengaja tidak ditampilkan supaya tidak mudah diakali.
      </p>

      <ul className="grid grid-cols-1 gap-3 app:grid-cols-2 app:gap-4">
        {items.map((item) => (
          <ProgressCard
            key={`${item.officeId}|${item.serviceSlug}|${item.feeVariant}`}
            item={item}
          />
        ))}
      </ul>

      {hidden > 0 ? (
        <p className="text-xs leading-normal text-app-muted">
          Masih ada {hidden} layanan lain yang sudah mulai terisi.
        </p>
      ) : null}
    </div>
  );
}

function ProgressCard({ item }: { item: GroupProgress }) {
  const advanced = item.stage === "hampir-cukup";

  return (
    <li className={`${APP_CARD} flex flex-col gap-3 p-4`}>
      <div className="min-w-0">
        <p className="break-words text-sm font-semibold text-app-text">
          {item.officeName}
        </p>
        <p className="mt-1 break-words text-xs leading-normal text-app-muted">
          {item.serviceName} · {item.feeVariant}
        </p>
      </div>

      <div aria-hidden="true" className="flex gap-1">
        <div className={`${SEGMENT} bg-app-primary`} />
        <div
          className={`${SEGMENT} ${advanced ? "bg-app-primary" : "bg-app-track"}`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-xs font-semibold text-app-text-2">
          {STAGE_LABEL[item.stage]}
        </p>
        <Link
          href={`/lapor?layanan=${item.serviceSlug}`}
          className={LINK_TEXT}
        >
          Laporkan
          <span className="sr-only">
            {" "}
            {item.serviceName} di {item.officeName}
          </span>
        </Link>
      </div>
    </li>
  );
}
