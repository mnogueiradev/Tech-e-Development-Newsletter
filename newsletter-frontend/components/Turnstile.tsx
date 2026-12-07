"use client";

import { useEffect, useRef } from "react";

type TurnstileOptions = {
  sitekey: string;
  action: string;
  appearance: "always";
  theme: "light";
  language: string;
  callback: (token: string) => void;
  "error-callback": () => void;
  "expired-callback": () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAGkfBhEVABg80GJ7";

  useEffect(() => {
    if (!siteKey) return;

    let active = true;
    let widgetId: string | undefined;
    const render = () => {
      if (!active || !window.turnstile || !containerRef.current) return;

      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action: "newsletter_signup",
        appearance: "always",
        theme: "light",
        language: "pt-BR",
        callback: onToken,
        "error-callback": () => onToken(""),
        "expired-callback": () => onToken(""),
      });
    };

    let script = document.getElementById("cloudflare-turnstile-script");
    if (window.turnstile) {
      render();
    } else {
      if (!script) {
        script = document.createElement("script");
        script.id = "cloudflare-turnstile-script";
        script.setAttribute("src", "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
        script.setAttribute("async", "true");
        script.setAttribute("defer", "true");
      }
      script.addEventListener("load", render, { once: true });
      if (!script.isConnected) document.head.appendChild(script);
    }

    return () => {
      active = false;
      if (widgetId !== undefined) window.turnstile?.remove(widgetId);
    };
  }, [onToken, siteKey]);

  if (!siteKey) {
    return <p role="alert">A verificação de segurança ainda não está configurada.</p>;
  }

  return <div ref={containerRef} className="turnstile-widget" />;
}
