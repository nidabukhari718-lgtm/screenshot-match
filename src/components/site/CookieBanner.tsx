import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";
import { cn } from "@/lib/utils";

const PURPOSES: Purpose[] = ["analytics"];
const POLICY_PATH = "/legal/privacy";
const btn = "inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-navy bg-card px-5 text-base font-semibold text-foreground hover:bg-secondary";

/** Consent dialog. Blocks the page until answered, except on the privacy policy where it is a bottom panel. */
export function CookieBanner({ shellId }: { shellId: string }) {
  const [mode, setMode] = useState<"closed" | "banner" | "settings">("closed");
  const [analytics, setAnalytics] = useState(false);
  const [gpc, setGpc] = useState(false);
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const onPolicy = pathname === POLICY_PATH;
  const blocking = mode !== "closed" && !onPolicy;

  useEffect(() => {
    let alive = true;
    void needsAnswer(PURPOSES).then((need) => {
      if (alive && need) setMode((m) => (m === "closed" ? "banner" : m));
    });
    const openSettings = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setGpc((navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      setMode("settings");
    };
    window.addEventListener("open-cookie-settings", openSettings);
    const off = onConsentChange(() => setAnalytics(readChoice("analytics") === "granted"));
    return () => {
      alive = false;
      window.removeEventListener("open-cookie-settings", openSettings);
      off();
    };
  }, []);

  // Block the page behind the dialog; on the policy page only pad the bottom so nothing is covered.
  useEffect(() => {
    const shell = document.getElementById(shellId);
    if (!shell) return;
    if (blocking) {
      shell.setAttribute("inert", "");
      document.body.style.overflow = "hidden";
      ref.current?.querySelector<HTMLElement>("button")?.focus();
    } else {
      shell.removeAttribute("inert");
      document.body.style.overflow = "";
    }
    shell.style.paddingBottom = mode !== "closed" && onPolicy ? `${ref.current?.offsetHeight ?? 0}px` : "";
    return () => {
      shell.removeAttribute("inert");
      document.body.style.overflow = "";
      shell.style.paddingBottom = "";
    };
  }, [blocking, mode, onPolicy, shellId]);

  if (mode === "closed") return null;

  const answer = (choice: "granted" | "denied") => {
    saveChoices({ analytics: choice });
    setMode("closed");
  };

  const trapFocus = (e: React.KeyboardEvent) => {
    if (!blocking || e.key !== "Tab") return;
    const items = ref.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled])");
    if (!items || items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  return (
    <div className={cn("no-print z-[100]", blocking ? "fixed inset-0 flex items-center justify-center bg-navy/70 p-4" : "fixed inset-x-0 bottom-0")}>
      <div
        ref={ref}
        role="dialog"
        aria-modal={blocking ? "true" : undefined}
        aria-labelledby="cookie-title"
        onKeyDown={trapFocus}
        className={cn("w-full bg-card p-6 text-foreground shadow-2xl", blocking ? "max-w-lg rounded-3xl" : "border-t")}
      >
        <div className={cn(!blocking && "mx-auto max-w-3xl")}>
          <h2 id="cookie-title" className="text-xl font-semibold">
            {mode === "settings" ? "Cookie settings" : "Your privacy choices"}
          </h2>
          {mode === "banner" ? (
            <>
              <p className="mt-3 text-sm text-muted-foreground">
                We count visits without identifying you. If you accept, we also measure clicks. This helps us improve the site. Read our{" "}
                <Link to="/legal/$slug" params={{ slug: "privacy" }} className="font-medium text-link underline underline-offset-2">
                  privacy policy
                </Link>
                .
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button type="button" className={btn} onClick={() => answer("denied")}>
                  Reject all
                </button>
                <button type="button" className={btn} onClick={() => answer("granted")}>
                  Accept all
                </button>
              </div>
              <button
                type="button"
                className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground underline underline-offset-4"
                onClick={() => {
                  setAnalytics(readChoice("analytics") === "granted");
                  setGpc((navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
                  setMode("settings");
                }}
              >
                Cookie settings
              </button>
            </>
          ) : (
            <>
              {gpc && <p className="mt-3 rounded-xl bg-secondary p-3 text-sm">Your browser's privacy signal applies, so optional measurement stays off.</p>}
              <ul className="mt-4 divide-y rounded-2xl border">
                <li className="flex items-center justify-between gap-4 p-4">
                  <span>
                    <span className="block font-semibold">Necessary</span>
                    <span className="block text-sm text-muted-foreground">Needed for the site to work. We count visits without identifying you.</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium text-muted-foreground">Always on</span>
                </li>
                <li className="flex items-center justify-between gap-4 p-4">
                  <label htmlFor="consent-analytics">
                    <span className="block font-semibold">Analytics, provided by Lovable</span>
                    <span className="block text-sm text-muted-foreground">Measures clicks so we can improve the site.</span>
                  </label>
                  <input
                    id="consent-analytics"
                    type="checkbox"
                    role="switch"
                    checked={!gpc && analytics}
                    disabled={gpc}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="size-6 shrink-0 accent-link"
                  />
                </li>
              </ul>
              <button type="button" className={cn(btn, "mt-5 w-full")} onClick={() => answer(!gpc && analytics ? "granted" : "denied")}>
                Save choices
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
