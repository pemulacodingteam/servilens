import { formatFee } from "@/lib/format";
import type { Fee } from "@/lib/services/schema";

export function FeeList({ fees }: { fees: readonly Fee[] }) {
  return (
    <ul className="flex flex-col">
      {fees.map((fee) => (
        <li
          key={fee.label}
          className="flex items-start justify-between gap-4 border-b border-app-border-subtle py-2.5 first:pt-0 last:border-b-0 last:pb-0"
        >
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-app-text">{fee.label}</p>
            <p className="mt-0.5 text-xs leading-[1.45] text-app-muted">
              Dasar: {fee.basis}
            </p>
          </div>
          <p
            className={`shrink-0 text-[15px] font-bold tabular-nums ${
              fee.amountIdr === 0
                ? "rounded-md bg-app-success-bg px-2 py-0.5 text-app-success-text"
                : "text-app-text"
            }`}
          >
            {formatFee(fee.amountIdr)}
          </p>
        </li>
      ))}
    </ul>
  );
}
