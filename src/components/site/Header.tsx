import { Link, useLocation } from "@tanstack/react-router";
import { ChevronDown, MapPin, Menu, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CALCULATORS } from "@/lib/calculators";
import { CATEGORIES, GUIDES, SERVICES } from "@/lib/site-data";
import { useUsState } from "@/lib/state-context";
import { US_STATES } from "@/lib/us-states";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight", className)}>
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="none" stroke="var(--aqua)" strokeWidth="2.5" />
        <path d="M17 34 32 20l15 14v13H17z" fill="none" stroke="var(--gold)" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M28 47v-9h8v9" fill="none" stroke="var(--aqua)" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <span>
        CrazyEstate<span className="text-gold">Tools</span>
      </span>
    </span>
  );
}

export function StateSelect({ className, id }: { className?: string; id: string }) {
  const { state, setStateCode } = useUsState();
  return (
    <label htmlFor={id} className={cn("flex min-h-11 items-center gap-1.5 rounded-full border border-on-navy/20 pl-3 pr-1 text-sm text-on-navy", className)}>
      <MapPin className="size-4 shrink-0 text-aqua" aria-hidden="true" />
      <span className="sr-only">Your state</span>
      <select
        id={id}
        value={state?.code ?? ""}
        onChange={(e) => setStateCode(e.target.value)}
        className="min-h-10 max-w-36 cursor-pointer rounded-full bg-navy pr-1 text-sm text-on-navy"
      >
        <option value="">All states</option>
        {US_STATES.map((s) => (
          <option key={s.code} value={s.code}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}

type Hit =
  | { kind: "Tool"; slug: string; title: string; text: string }
  | { kind: "Guide"; slug: string; title: string; text: string }
  | { kind: "Service"; slug: string; title: string; text: string }
  | { kind: "Hub"; slug: string; title: string; text: string };

const INDEX: Hit[] = [
  ...CALCULATORS.map((c): Hit => ({ kind: "Tool", slug: c.slug, title: c.name, text: c.short })),
  ...CATEGORIES.map((c): Hit => ({ kind: "Hub", slug: c.id, title: `${c.name} tools`, text: c.blurb })),
  ...GUIDES.map((x): Hit => ({ kind: "Guide", slug: x.slug, title: x.title, text: x.excerpt })),
  ...SERVICES.map((s): Hit => ({ kind: "Service", slug: s.slug, title: s.name, text: s.short })),
];

/** Site-wide search with autocomplete. */
export function SearchBox({ onNavigate, autoFocus }: { onNavigate: () => void; autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return INDEX.filter((h) => h.kind === "Tool").slice(0, 6);
    return INDEX.filter((h) => words.every((w) => `${h.title} ${h.text}`.toLowerCase().includes(w))).slice(0, 8);
  }, [q]);
  const row = "flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-secondary focus-visible:bg-secondary";
  const inner = (h: Hit) => (
    <>
      <span className="min-w-0">
        <span className="block truncate font-medium text-foreground">{h.title}</span>
        <span className="block truncate text-sm text-muted-foreground">{h.text}</span>
      </span>
      <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-link">{h.kind}</span>
    </>
  );
  return (
    <div>
      <div className="flex min-h-12 items-center gap-2 rounded-full border border-input bg-card px-4 focus-within:ring-2 focus-within:ring-ring/40">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
          aria-label="Search calculators, guides and services"
          placeholder="Search calculators, guides and services"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus={autoFocus}
          className="min-h-12 w-full min-w-0 bg-transparent text-base text-foreground outline-hidden placeholder:text-muted-foreground"
        />
      </div>
      <p className="mt-4 px-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{q ? "Results" : "Popular tools"}</p>
      <ul id="search-results" role="listbox" aria-label="Search results" className="mt-1">
        {hits.length === 0 && <li className="px-3 py-4 text-muted-foreground">No matches. Try "mortgage", "rent" or "closing costs".</li>}
        {hits.map((h) => (
          <li key={h.kind + h.slug} role="option" aria-selected="false">
            {h.kind === "Tool" && (
              <Link to="/calculators/$slug" params={{ slug: h.slug }} onClick={onNavigate} className={row}>
                {inner(h)}
              </Link>
            )}
            {h.kind === "Hub" && (
              <Link to="/tools/$category" params={{ category: h.slug }} onClick={onNavigate} className={row}>
                {inner(h)}
              </Link>
            )}
            {h.kind === "Guide" && (
              <Link to="/guides/$slug" params={{ slug: h.slug }} onClick={onNavigate} className={row}>
                {inner(h)}
              </Link>
            )}
            {h.kind === "Service" && (
              <Link to="/services/$slug" params={{ slug: h.slug }} onClick={onNavigate} className={row}>
                {inner(h)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const NAV = [
  { to: "/guides", label: "Guides" },
  { to: "/services", label: "Services" },
  { to: "/rates", label: "Rates" },
  { to: "/about", label: "About" },
] as const;

export function Header() {
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setMega(false);
    setMobile(false);
    setSearch(false);
  }, [pathname]);

  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [mega]);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const navLink = "inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-on-navy-muted hover:text-on-navy";

  return (
    <header className="zone-dark no-print sticky top-0 z-50 border-b border-on-navy/10">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="CrazyEstateTools home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="ml-4 hidden items-center lg:flex">
          <div ref={megaRef}>
            <button type="button" aria-expanded={mega} aria-controls="tools-menu" onClick={() => setMega((v) => !v)} className={cn(navLink, mega && "text-on-navy")}>
              Tools <ChevronDown className={cn("ml-1 size-4 transition-transform", mega && "rotate-180")} aria-hidden="true" />
            </button>
            {mega && (
              <div id="tools-menu" className="absolute inset-x-0 top-full border-b border-aqua/25 bg-navy shadow-2xl">
                <div className="mx-auto grid max-w-7xl grid-cols-5 gap-2 px-8 py-6">
                  {CATEGORIES.map((c) => (
                    <Link key={c.id} to="/tools/$category" params={{ category: c.id }} className="group flex items-start gap-3 rounded-2xl p-3 hover:bg-navy-panel">
                      <span className="glow-ring mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-raised text-aqua">
                        <c.icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-on-navy">{c.name}</span>
                        <span className="block text-xs text-on-navy-muted">{c.blurb}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="border-t border-on-navy/10">
                  <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-3 text-sm">
                    <span className="text-on-navy-muted">{CALCULATORS.length} free calculators, no signup</span>
                    <Link to="/tools" className="font-semibold text-aqua underline-offset-4 hover:underline">
                      View all tools
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={navLink} activeProps={{ className: "text-on-navy" }}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <StateSelect id="state-desktop" className="hidden xl:flex" />
          <button
            type="button"
            onClick={() => setSearch(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-on-navy/20 px-3 text-sm text-on-navy-muted hover:text-on-navy md:w-44 lg:w-36 xl:w-44"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Search</span>
            <span className="sr-only md:hidden">Search</span>
          </button>
          <Button asChild variant="gold" size="pillSm" className="hidden sm:inline-flex">
            <Link to="/tools">Free Tools</Link>
          </Button>
          <button type="button" aria-label="Open menu" aria-expanded={mobile} onClick={() => setMobile(true)} className="inline-flex size-11 items-center justify-center rounded-full border border-on-navy/20 lg:hidden">
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Dialog open={search} onOpenChange={setSearch}>
        <DialogContent className="top-[12%] max-h-[80vh] translate-y-0 overflow-y-auto rounded-3xl sm:max-w-xl">
          <DialogTitle className="font-display">Search</DialogTitle>
          <DialogDescription className="sr-only">Find calculators, guides and services</DialogDescription>
          <SearchBox onNavigate={() => setSearch(false)} autoFocus />
        </DialogContent>
      </Dialog>

      {mobile && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[60] overflow-y-auto bg-navy text-on-navy lg:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <Logo />
            <button type="button" aria-label="Close menu" onClick={() => setMobile(false)} className="inline-flex size-11 items-center justify-center rounded-full border border-on-navy/20">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="space-y-4 px-4 pb-10">
            <div className="rounded-3xl bg-background p-4 text-foreground">
              <SearchBox onNavigate={() => setMobile(false)} />
            </div>
            <StateSelect id="state-mobile" className="w-full [&_select]:max-w-none [&_select]:flex-1" />
            <details className="rounded-2xl bg-navy-panel" open>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
                Tools <ChevronDown className="size-5" aria-hidden="true" />
              </summary>
              <ul className="px-2 pb-2">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <Link to="/tools/$category" params={{ category: c.id }} className="flex min-h-12 items-center gap-3 rounded-xl px-2 text-on-navy-muted">
                      <c.icon className="size-5 text-aqua" strokeWidth={1.75} aria-hidden="true" /> {c.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/tools" className="flex min-h-12 items-center px-2 font-semibold text-aqua">
                    View all tools
                  </Link>
                </li>
              </ul>
            </details>
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="flex min-h-14 items-center border-b border-on-navy/10 px-2 font-display text-lg font-semibold">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild variant="gold" size="pill" className="w-full">
              <Link to="/tools">Free Tools</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

