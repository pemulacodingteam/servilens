"use client";

import { useState } from "react";

type Item = { question: string; answer: string };

// Satu pertanyaan terbuka dalam satu waktu, yang pertama terbuka saat dimuat.
// Tinggi panel dianimasikan lewat grid-template-rows (0fr ke 1fr) karena tinggi
// auto tidak bisa ditransisikan langsung. Panel tertutup diberi inert supaya
// isinya tidak bisa difokus dan dilewati pembaca layar.
export function FaqAccordion({ items }: { items: readonly Item[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-line">
      {items.map((item, index) => {
        const open = openIndex === index;
        const buttonId = `faq-pertanyaan-${index}`;
        const panelId = `faq-jawaban-${index}`;
        return (
          <div key={item.question} className="border-b border-line">
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : index)}
                className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 py-[18px] text-left text-base font-medium transition-colors duration-200 hover:text-blue-deep"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="relative size-3.5 shrink-0 text-ink-subtle transition-colors duration-200 group-hover:text-blue-deep"
                >
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 rounded-full bg-current" />
                  <span
                    className={`absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 rounded-full bg-current transition-transform duration-300 ease-out ${
                      open ? "rotate-90" : ""
                    }`}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!open}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                open
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-[18px] pr-7 text-body-md leading-[1.6] text-ink-soft">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
