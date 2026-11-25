"use client";

import { useActionState } from "react";
import {
  INITIAL_ADMIN_ACTION_STATE,
  type AdminActionState,
} from "@/lib/admin/schema";

type Props = {
  action: (
    previous: AdminActionState,
    formData: FormData,
  ) => Promise<AdminActionState>;
  fields: Readonly<Record<string, string>>;
  label: string;
  pendingLabel: string;
  // Nama target untuk pembaca layar, mis. "laporan dari Satlantas".
  describe: string;
  tone?: "neutral" | "danger";
};

const TONE = {
  neutral:
    "border-app-border-control bg-white text-app-text hover:bg-app-subtle",
  danger: "border-[#fda29b] bg-white text-[#b42318] hover:bg-[#fef3f2]",
} as const;

export function ActionButton({
  action,
  fields,
  label,
  pendingLabel,
  describe,
  tone = "neutral",
}: Props) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_ADMIN_ACTION_STATE,
  );

  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        type="submit"
        aria-disabled={pending}
        onClick={(event) => {
          if (pending) event.preventDefault();
        }}
        className={`inline-flex min-h-11 items-center rounded-md border px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary aria-disabled:opacity-60 app:min-h-9 ${TONE[tone]}`}
      >
        {pending ? pendingLabel : label}
        <span className="sr-only"> {describe}</span>
      </button>
      {state.status === "error" ? (
        <p role="alert" className="max-w-[200px] text-xs text-[#b42318]">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
