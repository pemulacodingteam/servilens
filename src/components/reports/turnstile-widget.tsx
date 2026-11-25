"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type Props = {
  siteKey: string;
  // Berubah setiap kali server menjawab, token lama sudah terpakai.
  resetSignal: unknown;
  // Harus stabil (useCallback) karena masuk daftar dependensi efek.
  onToken: (token: string | null) => void;
};

export function TurnstileWidget({ siteKey, resetSignal, onToken }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const lastSignalRef = useRef(resetSignal);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!scriptReady || !container || !window.turnstile) return;

    const id = window.turnstile.render(container, {
      sitekey: siteKey,
      callback: (token) => onToken(token),
      "expired-callback": () => onToken(null),
      "error-callback": () => onToken(null),
    });
    widgetIdRef.current = id;

    return () => {
      window.turnstile?.remove(id);
      widgetIdRef.current = null;
    };
  }, [scriptReady, siteKey, onToken]);

  useEffect(() => {
    if (lastSignalRef.current === resetSignal) return;
    lastSignalRef.current = resetSignal;

    const id = widgetIdRef.current;
    if (id !== null && window.turnstile) {
      onToken(null);
      window.turnstile.reset(id);
    }
  }, [resetSignal, onToken]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div ref={containerRef} className="min-h-[65px]" />
    </>
  );
}
