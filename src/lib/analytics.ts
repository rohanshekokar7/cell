export type AnalyticsEventName =
  | "page_view"
  | "cta_click"
  | "form_step"
  | "registration_submit"
  | "submission_create";

export function trackEvent(
  eventName: AnalyticsEventName,
  payload: { path: string; step?: string; metadata?: Record<string, string | number | boolean> }
) {
  if (typeof window === "undefined") return;
  const provider = (process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER || "internal").toLowerCase();
  if (provider === "none") return;

  try {
    if (provider === "plausible") {
      const plausible = (window as unknown as { plausible?: (name: string, opts?: unknown) => void }).plausible;
      plausible?.(eventName, { props: { path: payload.path, step: payload.step, ...payload.metadata } });
      return;
    }

    if (provider === "umami") {
      const umami = (window as unknown as { umami?: { track: (name: string, data?: unknown) => void } }).umami;
      umami?.track(eventName, { path: payload.path, step: payload.step, ...payload.metadata });
      return;
    }

    const body = JSON.stringify({
      eventName,
      path: payload.path,
      step: payload.step,
      metadata: payload.metadata ?? {},
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
    }
  } catch {
    // Non-blocking analytics
  }
}
