"use client";

import * as React from "react";
import Script from "next/script";

export function TurnstileField({
  onToken,
}: {
  onToken: (token: string) => void;
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    if (!siteKey || !loaded || !containerRef.current) return;
    const turnstile = (
      window as unknown as {
        turnstile?: {
          render: (
            el: HTMLElement,
            opts: { sitekey: string; callback: (t: string) => void }
          ) => string;
          remove: (id: string) => void;
        };
      }
    ).turnstile;
    if (!turnstile) return;

    const widgetId = turnstile.render(containerRef.current, {
      sitekey: siteKey,
      callback: onToken,
    });
    return () => {
      turnstile.remove(widgetId);
    };
  }, [siteKey, loaded, onToken]);

  if (!siteKey) {
    return null;
  }

  return (
    <div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setLoaded(true)}
      />
      <div ref={containerRef} className="my-2" />
    </div>
  );
}
