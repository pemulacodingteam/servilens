import type { Tone } from "@/components/app/tone";
import type { ClarityBand } from "@/lib/stats/clarity";

export const BAND_TONE: Record<ClarityBand, Tone> = {
  jernih: "success",
  "agak-keruh": "warning",
  keruh: "danger",
};

export const BAND_BADGE: Record<ClarityBand, string> = {
  jernih: "bg-app-success-bg text-app-success-text",
  "agak-keruh": "bg-[#fffaeb] text-[#93370d]",
  keruh: "bg-[#fef3f2] text-[#b42318]",
};
