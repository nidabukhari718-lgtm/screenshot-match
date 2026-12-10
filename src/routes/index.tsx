import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarCheck, Flag, PenLine } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NewsletterForm } from "@/components/site/forms";
import { QuickMortgage } from "@/components/site/QuickMortgage";
import { ArrowLabel, ArticleCard, Container, DataTable, FaqList, GlowIcon, SectionHeading, ServiceCard, ToolCard } from "@/components/site/ui";
import { CALCULATORS, type Persona } from "@/lib/calculators";
import { CATEGORIES, GUIDES, HOME_FAQS, IMAGES, PERSONAS, RATES, RATES_AS_OF, SERVICES, TOOL_COUNT, toolIcon } from "@/lib/site-data";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo("Smart Calculators for Smarter Real Estate Decisions", "Free mortgage, rental, investment and closing cost calculators for US home buyers, sellers, landlords and investors. No signup."),
  }),
  component: Index,
});

const popular = CALCULATORS.filter((c) => c.popular);
const HUD = [
  { label: "Mortgage", slug: "mortgage-payment", pos: "left-[4%] top-[20%]" },
  { label: "Taxes", slug: "property-tax", pos: "right-[4%] top-[14%]" },
  { label: "Insurance", slug: "mortgage-payment", pos: "left-[2%] top-[58%]" },
  { label: "Rent", slug: "rental-cash-flow", pos: "right-[2%] top-[52%]" },
  { label: "ROI", slug: "cash-on-cash-return", pos: "left-[38%] bottom-[4%]" },
] as const;

function Index() {
  const [persona, setPersona] = useState<Persona>("buyer");
  const personaTools = CALCULATORS.filter((c) => c.personas.includes(persona)).slice(0, 4);
  const activePersona = PERSONAS.find((p) => p.id === persona);

  return (
    <>
      {/* Hero */}
      <section className="zone-dark relative isolate overflow-hidden">
        <img src={IMAGES.hero} alt="" fetchPriority="high" width={1792} height={1008} className="absolute inset-0 -z-20 size-full object-cover object-[78%_center]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/85 to-navy/25" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-navy to-transparent" />
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:py-20">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-aqua/40 px-3 py-1 text-sm font-medium text-aqua">
              <span className="size-2 rounded-full bg-aqua" aria-hidden="true" /> Property intelligence, free for everyone
            </p>
            <h1 className="mt-5 text-4xl font-bold sm:text-5xl lg:text-[3.5rem]">
              Smart Calculators for <span className="text-gold">Smarter</span> Real Estate Decisions
            </h1>
            <p className="mt-5 max-w-xl text-lg text-on-navy-muted">
              Mortgage, rent, investment and closing cost tools built for US buyers, sellers, landlords and investors. Instant answers, clear formulas, no signup.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="pill">
                <Link to="/tools">
                  Explore Tools <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="aqua" size="pill">
                <Link to="/guides">Browse Guides</Link>
              </Button>
            </div>
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              {[
                [`${TOOL_COUNT}`, "Free tools"],
                [`${CATEGORIES.length}`, "Tool hubs"],
                ["50", "States + DC covered"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd>
                    <span className="tnum font-mono text-2xl font-semibold text-on-navy">{value}</span>{" "}
                    <span className="text-on-navy-muted">{label}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {popular.slice(0, 3).map((c) => {
                const Icon = toolIcon(c.slug);
                return (
                  <li key={c.slug}>
                    <Link to="/calculators/$slug" params={{ slug: c.slug }} className="glass flex h-full min-h-16 items-center gap-3 rounded-2xl p-3 transition-transform hover:-translate-y-0.5">
                      <span className="glow-ring inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-aqua">
                        <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold leading-tight">{c.name.replace(" Calculator", "")}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="animate-fade-up">
            <QuickMortgage />
          </div>
        </Container>
      </section>

      {/* I am a... */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Start here" title="I am a..." text="Pick your role and jump straight to the tools people like you use most." />
          <div role="tablist" aria-label="Choose your role" className="flex flex-wrap gap-2">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={persona === p.id}
                onClick={() => setPersona(p.id)}
                className={cn("min-h-12 rounded-full px-6 text-base font-semibold", persona === p.id ? "bg-navy text-on-navy glow-ring" : "border border-input bg-card hover:bg-secondary")}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-muted-foreground">{activePersona?.line}</p>
          <div role="tabpanel" className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {personaTools.map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </Container>
      </section>

      {/* Popular tools */}
      <section className="border-y bg-card py-14 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Popular tools"
            title="The calculators people open first"
            action={
              <Link to="/tools">
                <ArrowLabel>View all {TOOL_COUNT} tools</ArrowLabel>
              </Link>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </Container>
      </section>

      {/* Category hubs */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Tool hubs" title="Every part of the deal, organized" text="Ten hubs covering the full path from first budget to final sale." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((c) => (
              <Link key={c.id} to="/tools/$category" params={{ category: c.id }} className="card-light flex h-full flex-col items-start rounded-3xl p-6 hover-lift">
                <GlowIcon icon={c.icon} className="size-14" />
                <h3 className="mt-5 text-lg font-semibold">{c.name}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{c.blurb}</p>
                <p className="mt-3 text-sm font-semibold text-link">
                  {CALCULATORS.filter((t) => t.category === c.id).length} tools
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Trust strip */}
      <section className="border-y bg-card py-8">
        <Container className="grid gap-6 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.4fr)] lg:items-center">
          {[
            { icon: BadgeCheck, title: "Free, no signup", text: "Open any tool and start." },
            { icon: CalendarCheck, title: "Updated rates", text: "Every page shows its review date." },
            { icon: Flag, title: "Built for US buyers", text: "State-level property tax defaults." },
          ].map((t) => (
            <div key={t.title} className="flex items-center gap-3">
              <t.icon className="size-7 shrink-0 text-link" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="font-display font-semibold">{t.title}</p>
                <p className="text-sm text-muted-foreground">{t.text}</p>
              </div>
            </div>
          ))}
          <p className="text-sm text-muted-foreground lg:border-l lg:pl-6">
            Every calculator shows its formula, assumptions and a worked example.{" "}
            <Link to="/legal/$slug" params={{ slug: "methodology" }} className="font-medium text-link underline underline-offset-2">
              Read our methodology
            </Link>
          </p>
        </Container>
      </section>

      {/* Smart-home cutaway band */}
      <section className="zone-dark py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-aqua">See the whole picture</p>
            <h2 className="text-3xl font-bold sm:text-4xl">Every cost inside one home, mapped</h2>
            <p className="mt-4 text-on-navy-muted">
              A home is more than a price. Tap a label to open the calculator for that part of the cost, from the loan itself to the return it can earn as a rental.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 lg:hidden">
              {HUD.map((h) => (
                <li key={h.label}>
                  <Link to="/calculators/$slug" params={{ slug: h.slug }} className="inline-flex min-h-12 items-center rounded-full border border-aqua/60 px-5 font-semibold text-aqua">
                    {h.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <img src={IMAGES.cutaway} alt="Cutaway illustration of a two-storey home with glowing outlines" loading="lazy" width={1472} height={1104} className="aspect-[4/3] w-full rounded-3xl object-cover" />
            {HUD.map((h) => (
              <Link
                key={h.label}
                to="/calculators/$slug"
                params={{ slug: h.slug }}
                className={cn("glass absolute hidden min-h-12 items-center gap-2 rounded-full py-1 pl-2 pr-4 text-sm font-semibold transition-transform hover:-translate-y-0.5 lg:inline-flex", h.pos)}
              >
                <span className="glow-ring animate-glow-pulse inline-flex size-8 items-center justify-center rounded-full bg-navy text-aqua">
                  {(() => {
                    const Icon = toolIcon(h.slug);
                    return <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />;
                  })()}
                </span>
                {h.label}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Latest guides */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Latest guides"
            title="Understand the numbers behind the tools"
            action={
              <Link to="/guides">
                <ArrowLabel>All guides</ArrowLabel>
              </Link>
            }
          />
          <div className="grid gap-6 md:grid-cols-3">
            {GUIDES.slice(0, 3).map((x) => (
              <ArticleCard key={x.slug} guide={x} />
            ))}
          </div>
        </Container>
      </section>

      {/* Services */}
      <section className="border-y bg-card py-14 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Services"
            title="Ready for the next step?"
            text="When the numbers work, get connected with the right professional."
            action={
              <Link to="/services">
                <ArrowLabel>All services</ArrowLabel>
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.filter((s) => !s.partner).map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </div>
        </Container>
      </section>

      {/* Rates snapshot */}
      <section className="py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-link">Market snapshot</p>
            <h2 className="text-3xl font-bold sm:text-4xl">Mortgage rates at a glance</h2>
            <p className="mt-4 text-muted-foreground">Sample national averages as of {RATES_AS_OF}. Your rate depends on credit, down payment, loan type and location.</p>
            <Link to="/rates" className="mt-2 inline-block">
              <ArrowLabel>See the full rate table</ArrowLabel>
            </Link>
          </div>
          <div>
            <DataTable head={["Loan type", "Rate", "APR"]} rows={RATES.slice(0, 4).map((r) => [r.product, `${r.rate.toFixed(2)}%`, `${r.apr.toFixed(2)}%`])} />
            <p className="mt-2 text-xs text-muted-foreground">Illustrative sample figures dated {RATES_AS_OF}. Not an offer to lend.</p>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="border-t bg-card py-14 sm:py-20">
        <Container className="max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Questions people ask us" />
          <FaqList items={HOME_FAQS} />
        </Container>
      </section>

      {/* Newsletter + write for us */}
      <section className="zone-dark py-14 sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-2">
          <div className="card-dark rounded-3xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold">New tools and guides, in your inbox</h2>
            <p className="mt-2 text-on-navy-muted">An occasional email when we publish a new calculator or guide.</p>
            <div className="mt-5">
              <NewsletterForm source="home" dark />
            </div>
          </div>
          <div className="card-dark flex flex-col rounded-3xl p-6 sm:p-8">
            <GlowIcon icon={PenLine} dark />
            <h2 className="mt-4 text-2xl font-bold">Write for us or advertise</h2>
            <p className="mt-2 flex-1 text-on-navy-muted">Reach US buyers, sellers, landlords and investors with a guest post or a clearly labeled placement.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="pill">
                <Link to="/services/$slug" params={{ slug: "write-for-us" }}>
                  Write for Us
                </Link>
              </Button>
              <Button asChild variant="aqua" size="pill">
                <Link to="/services/$slug" params={{ slug: "advertise" }}>
                  Advertise
                </Link>
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
