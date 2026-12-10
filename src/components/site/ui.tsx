import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Clock, Info, Printer, Share2, ShieldCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Calculator } from "@/lib/calculators";
import { getCategory, SITE, toolIcon, type Guide, type Service } from "@/lib/site-data";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function GlowIcon({ icon: Icon, dark, pulse, className }: { icon: LucideIcon; dark?: boolean; pulse?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "glow-ring inline-flex size-12 shrink-0 items-center justify-center rounded-full",
        dark ? "bg-navy-raised text-aqua" : "bg-navy text-aqua",
        pulse && "animate-glow-pulse",
        className,
      )}
    >
      <Icon className="size-5" strokeWidth={1.75} />
    </span>
  );
}

export function SectionHeading({ eyebrow, title, text, dark, action }: { eyebrow?: string; title: string; text?: string; dark?: boolean; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={cn("mb-2 text-sm font-semibold uppercase tracking-widest", dark ? "text-aqua" : "text-link")}>{eyebrow}</p>
        )}
        <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
        {text && <p className={cn("mt-3", dark ? "text-on-navy-muted" : "text-muted-foreground")}>{text}</p>}
      </div>
      {action}
    </div>
  );
}

const linkClass = (dark?: boolean) =>
  cn("inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline", dark ? "text-aqua" : "text-link");

export function ArrowLabel({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className={linkClass(dark)}>
      {children}
      <ArrowRight className="size-4" aria-hidden="true" />
    </span>
  );
}

export function ToolCard({ calc, dark }: { calc: Calculator; dark?: boolean }) {
  return (
    <Link
      to="/calculators/$slug"
      params={{ slug: calc.slug }}
      className={cn("group flex h-full flex-col rounded-3xl p-6 hover-lift", dark ? "card-dark" : "card-light")}
    >
      <GlowIcon icon={toolIcon(calc.slug)} dark={dark ?? false} />
      <h3 className="mt-5 text-lg font-semibold">{calc.name.replace(" Calculator", "")}</h3>
      <p className={cn("mt-2 flex-1 text-sm", dark ? "text-on-navy-muted" : "text-muted-foreground")}>{calc.short}</p>
      <span className="mt-3">
        <ArrowLabel dark={dark ?? false}>Open Calculator</ArrowLabel>
      </span>
    </Link>
  );
}

export function Pill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "sponsored" | "dark" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        tone === "default" && "bg-accent text-link",
        tone === "sponsored" && "bg-gold-tint text-foreground ring-1 ring-gold",
        tone === "dark" && "bg-navy-raised text-aqua",
      )}
    >
      {children}
    </span>
  );
}

export function ArticleCard({ guide }: { guide: Guide }) {
  return (
    <Link to="/guides/$slug" params={{ slug: guide.slug }} className="card-light group flex h-full flex-col overflow-hidden rounded-3xl hover-lift">
      <div className="relative aspect-[3/2] overflow-hidden bg-navy">
        <img src={guide.image} alt="" loading="lazy" width={1536} height={1024} className="size-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-navy/80 to-transparent" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Pill>{getCategory(guide.category)?.name ?? "Guide"}</Pill>
          {guide.sponsored && <Pill tone="sponsored">Sponsored</Pill>}
        </div>
        <h3 className="mt-3 text-xl font-semibold group-hover:text-link">{guide.title}</h3>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">{guide.excerpt}</p>
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="size-4" aria-hidden="true" /> {guide.readMinutes} min read
        </p>
      </div>
    </Link>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <div className="card-light flex h-full flex-col rounded-3xl p-6">
      <GlowIcon icon={service.icon} />
      <h3 className="mt-5 text-xl font-semibold">{service.name}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{service.short}</p>
      <ul className="mt-4 flex-1 space-y-2 text-sm">
        {service.included.map((item) => (
          <li key={item} className="flex gap-2">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-positive-strong" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <Button asChild variant="navy" size="pillSm" className="mt-6 self-start">
        <Link to="/services/$slug" params={{ slug: service.slug }}>
          {service.formLabel} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}

/** Reserved-height ad placeholder, always labeled, so real ads cause no layout shift. */
export function AdSlot({ size = "banner", className }: { size?: "banner" | "sidebar" | "inline"; className?: string }) {
  const h = size === "sidebar" ? "h-[280px]" : size === "inline" ? "h-[250px] sm:h-[120px]" : "h-[120px]";
  return (
    <aside aria-label="Advertisement" className={cn("no-print", className)}>
      <p className="mb-1 text-center text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Advertisement</p>
      <div className={cn("flex items-center justify-center rounded-2xl border border-dashed border-input bg-secondary text-sm text-muted-foreground", h)}>
        Ad space
      </div>
    </aside>
  );
}

const AFFILIATES = [
  { title: "Compare lenders", text: "See mortgage options for your state.", slug: "lender-matching" },
  { title: "Find an agent", text: "Get introduced to a local agent.", slug: "find-an-agent" },
  { title: "Book an inspector", text: "Line up an inspection before closing.", slug: "home-inspector-matching" },
] as const;

export function AffiliateCards() {
  return (
    <section aria-label="Partner offers" className="no-print">
      <div className="grid gap-4 sm:grid-cols-3">
        {AFFILIATES.map((a) => (
          <Link key={a.slug} to="/services/$slug" params={{ slug: a.slug }} className="card-light rounded-2xl p-5 hover-lift">
            <p className="font-display font-semibold">{a.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{a.text}</p>
            <ArrowLabel>Get started</ArrowLabel>
          </Link>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Affiliate disclosure: we may earn a commission from partners featured here.{" "}
        <Link to="/legal/$slug" params={{ slug: "affiliate-disclosure" }} className="font-medium text-link underline underline-offset-2">
          Learn more
        </Link>
      </p>
    </section>
  );
}

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("flex gap-3 rounded-2xl border bg-secondary p-4 text-sm text-muted-foreground", className)}>
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        For general information only. This is not financial or legal advice. Results are estimates; speak with a licensed professional before making decisions.{" "}
        <Link to="/legal/$slug" params={{ slug: "disclaimer" }} className="font-medium text-link underline underline-offset-2">
          Full disclaimer
        </Link>
      </span>
    </p>
  );
}

export function AuthorBox({ contributor }: { contributor?: string | undefined }) {
  return (
    <div className="card-light flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-navy font-display text-lg font-bold text-gold" aria-hidden="true">
        {contributor ? contributor.slice(0, 1) : "CE"}
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-display text-base font-semibold">{contributor ? `Written by ${contributor}` : `Written by the ${SITE.team}`}</p>
        <p className="mt-1 text-muted-foreground">
          {contributor ? "Guest contributor. " : ""}Reviewed for accuracy by the {SITE.team}. Formulas and assumptions are checked against our{" "}
          <Link to="/legal/$slug" params={{ slug: "methodology" }} className="font-medium text-link underline underline-offset-2">
            methodology
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export interface Crumb {
  label: string;
  to?: "/" | "/tools" | "/guides" | "/services";
  category?: string;
}

export function Breadcrumbs({ items, dark }: { items: Crumb[]; dark?: boolean }) {
  const cls = cn("underline-offset-4 hover:underline", dark ? "text-on-navy-muted hover:text-on-navy" : "text-muted-foreground hover:text-foreground");
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className={cn("size-3.5", dark ? "text-on-navy-muted" : "text-muted-foreground")} aria-hidden="true" />}
            {item.category ? (
              <Link to="/tools/$category" params={{ category: item.category }} className={cls}>
                {item.label}
              </Link>
            ) : item.to ? (
              <Link to={item.to} className={cls}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={dark ? "text-on-navy" : "text-foreground"}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageActions({ dark }: { dark?: boolean }) {
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: document.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* cancelled */
    }
  };
  const cls = cn(
    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium",
    dark ? "border-on-navy/25 text-on-navy hover:bg-navy-raised" : "border-input bg-card hover:bg-secondary",
  );
  return (
    <div className="no-print flex flex-wrap gap-2">
      <button type="button" onClick={share} className={cls}>
        <Share2 className="size-4" aria-hidden="true" /> Share
      </button>
      <button type="button" onClick={() => window.print()} className={cls}>
        <Printer className="size-4" aria-hidden="true" /> Print
      </button>
    </div>
  );
}

/** Dark page header used by every inner page template. */
export function PageHero({ crumbs, title, text, eyebrow, children }: { crumbs: Crumb[]; title: string; text?: string; eyebrow?: ReactNode; children?: ReactNode }) {
  return (
    <header className="zone-dark relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-aqua/15 blur-3xl" />
      <Container className="relative py-8 sm:py-10">
        <Breadcrumbs items={crumbs} dark />
        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {eyebrow && <div className="mb-3 flex flex-wrap gap-2">{eyebrow}</div>}
            <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">{title}</h1>
            {text && <p className="mt-3 text-on-navy-muted">{text}</p>}
            <p className="mt-3 text-sm text-on-navy-muted">Last updated {SITE.updated}</p>
          </div>
          <PageActions dark />
        </div>
        {children}
      </Container>
    </header>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="card-light divide-y rounded-3xl">
      {items.map((item) => (
        <details key={item.q} className="group px-6">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display font-semibold [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronRight className="size-5 shrink-0 text-link transition-transform group-open:rotate-90" aria-hidden="true" />
          </summary>
          <p className="pb-5 text-muted-foreground">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function DataTable({ head, rows, totalLast }: { head: string[]; rows: string[][]; totalLast?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-[480px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-navy text-on-navy">
            {head.map((h, i) => (
              <th key={h + i} scope="col" className={cn("px-4 py-3 font-semibold", i === 0 && "sticky left-0 bg-navy")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => {
            const total = totalLast && r === rows.length - 1;
            const bg = total ? "bg-gold-tint" : r % 2 === 0 ? "bg-card" : "bg-background";
            return (
              <tr key={r} className={cn(bg, total && "font-semibold")}>
                {row.map((cell, i) => (
                  <td key={i} className={cn("px-4 py-3", i === 0 ? cn("sticky left-0 font-medium", bg) : "tnum")}>
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
