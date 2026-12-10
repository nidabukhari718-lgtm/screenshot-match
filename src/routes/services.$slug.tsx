import { createFileRoute, notFound } from "@tanstack/react-router";
import { BadgeCheck, CheckCircle2, Flag, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestForm } from "@/components/site/forms";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { AuthorBox, Container, Disclaimer, FaqList, GlowIcon, PageHero, Pill, SectionHeading, ServiceCard, ToolCard } from "@/components/site/ui";
import { CALCULATORS } from "@/lib/calculators";
import { getService, SERVICES } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const service = getService(params.slug);
    if (!service) throw notFound();
    return { name: service.name, short: service.short };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? seo(loaderData.name, loaderData.short) : [...seo("Service", "Real estate service."), { name: "robots", content: "noindex" }],
  }),
  component: ServicePage,
  notFoundComponent: RouteNotFound,
  errorComponent: RouteError,
});

function ServicePage() {
  const { slug } = Route.useParams();
  const service = getService(slug);
  if (!service) return <RouteNotFound />;
  const others = SERVICES.filter((s) => s.slug !== service.slug && s.partner === service.partner).slice(0, 3);

  return (
    <>
      <PageHero crumbs={[{ label: "Home", to: "/" }, { label: "Services", to: "/services" }, { label: service.name }]} title={service.name} text={service.intro} eyebrow={<Pill tone="dark">Service</Pill>}>
        <Button asChild variant="gold" size="pill" className="mt-6">
          <a href="#request">{service.formLabel}</a>
        </Button>
      </PageHero>
      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold">What's included</h2>
            <ul className="mt-4 space-y-3">
              {service.included.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckCircle2 className="mt-1 size-5 shrink-0 text-positive-strong" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-2xl font-bold">How it works</h2>
            <ol className="mt-4 space-y-4">
              {service.steps.map((step, i) => (
                <li key={step.title} className="card-light flex gap-4 rounded-2xl p-5">
                  <span className="glow-ring tnum flex size-10 shrink-0 items-center justify-center rounded-full bg-navy font-mono font-semibold text-aqua" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-display font-semibold">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <ul className="grid gap-3 sm:grid-cols-3" aria-label="Good to know">
            {[
              { icon: BadgeCheck, text: "No account needed" },
              { icon: Flag, text: "US requests only" },
              { icon: Tag, text: "Paid placements are labeled" },
            ].map((b) => (
              <li key={b.text} className="flex items-center gap-2 rounded-2xl border bg-card p-3 text-sm font-medium">
                <b.icon className="size-5 shrink-0 text-link" aria-hidden="true" /> {b.text}
              </li>
            ))}
          </ul>
        </div>

        <section id="request" aria-labelledby="request-title" className="glow-card h-fit rounded-3xl bg-card p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <GlowIcon icon={service.icon} />
            <div>
              <h2 id="request-title" className="text-2xl font-bold">
                {service.formLabel}
              </h2>
              <p className="text-sm text-muted-foreground">Pricing is quoted for your request. Tell us what you need.</p>
            </div>
          </div>
          <div className="mt-6">
            <RequestForm key={service.slug} service={service.slug} label={service.formLabel} messageHint={service.messageHint} />
          </div>
        </section>
      </Container>

      <Container className="pb-14">
        <section>
          <SectionHeading title="Frequently asked questions" />
          <FaqList items={service.faqs} />
        </section>
        <section className="mt-14">
          <SectionHeading title="Related services" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </div>
        </section>
        <section className="mt-14">
          <SectionHeading title="Related tools" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CALCULATORS.filter((c) => c.popular).slice(0, 4).map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </section>
        <div className="mt-14 grid gap-4">
          <AuthorBox />
          <Disclaimer />
        </div>
        <div className="zone-dark mt-10 flex flex-col items-start gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="font-display text-xl font-semibold">Ready when you are.</p>
          <Button asChild variant="gold" size="pill">
            <a href="#request">{service.formLabel}</a>
          </Button>
        </div>
      </Container>
    </>
  );
}
