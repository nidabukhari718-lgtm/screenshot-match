import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Clock, Lightbulb, MapPin } from "lucide-react";
import { Fragment } from "react";
import { Button } from "@/components/ui/button";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { AdSlot, ArticleCard, AuthorBox, Container, DataTable, Disclaimer, GlowIcon, PageHero, Pill, SectionHeading, ToolCard } from "@/components/site/ui";
import { CALCULATORS, getCalculator } from "@/lib/calculators";
import { getCategory, getGuide, GUIDES, toolIcon } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    const guide = getGuide(params.slug);
    if (!guide) throw notFound();
    return { title: guide.title, excerpt: guide.excerpt };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [...seo(loaderData.title, loaderData.excerpt), { property: "og:type", content: "article" }]
      : [...seo("Guide", "Real estate guide."), { name: "robots", content: "noindex" }],
  }),
  component: GuidePage,
  notFoundComponent: RouteNotFound,
  errorComponent: RouteError,
});

function GuidePage() {
  const { slug } = Route.useParams();
  const guide = getGuide(slug);
  if (!guide) return <RouteNotFound />;
  const category = getCategory(guide.category);
  const calc = getCalculator(guide.calculator);
  const relatedTools = [...(calc ? [calc] : []), ...CALCULATORS.filter((c) => c.category === guide.category && c.slug !== guide.calculator), ...CALCULATORS.filter((c) => c.popular)].filter((c, i, a) => a.indexOf(c) === i).slice(0, 4);
  const relatedGuides = GUIDES.filter((x) => x.slug !== guide.slug).slice(0, 3);
  const CalcIcon = toolIcon(guide.calculator);

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", to: "/" }, { label: "Guides", to: "/guides" }, { label: guide.title }]}
        title={guide.title}
        text={guide.excerpt}
        eyebrow={
          <>
            <Pill tone="dark">{category?.name ?? "Guide"}</Pill>
            {guide.sponsored && <Pill tone="sponsored">Sponsored</Pill>}
            <span className="inline-flex items-center gap-1.5 text-sm text-on-navy-muted">
              <Clock className="size-4" aria-hidden="true" /> {guide.readMinutes} min read
            </span>
          </>
        }
      />
      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[220px_minmax(0,1fr)_300px]">
        {/* Table of contents */}
        <aside className="no-print lg:order-1">
          <nav aria-label="Table of contents" className="card-light rounded-3xl p-5 lg:sticky lg:top-24">
            <p className="font-display font-semibold">On this page</p>
            <ol className="mt-2 space-y-1 text-sm">
              {guide.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="inline-flex min-h-9 items-center text-muted-foreground underline-offset-4 hover:text-link hover:underline">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="min-w-0 lg:order-2">
          <div className="relative mb-8 aspect-[3/2] overflow-hidden rounded-3xl bg-navy sm:aspect-[2/1]">
            <img src={guide.image} alt="" fetchPriority="high" width={1536} height={1024} className="size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-navy/80 to-transparent" />
          </div>

          <section aria-labelledby="takeaways" className="rounded-3xl border border-aqua/50 bg-accent p-6">
            <h2 id="takeaways" className="flex items-center gap-2 text-xl font-semibold">
              <Lightbulb className="size-5 text-link" aria-hidden="true" /> Key takeaways
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {guide.takeaways.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>

          {guide.sections.map((s, i) => (
            <Fragment key={s.id}>
              <section id={s.id} className="mt-10">
                <h2 className="text-2xl font-bold sm:text-3xl">{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p.slice(0, 40)} className="mt-4 text-lg leading-relaxed">
                    {p}
                  </p>
                ))}
                {s.table && (
                  <div className="mt-5">
                    <DataTable head={s.table.head} rows={s.table.rows} />
                  </div>
                )}
                {s.stateNote && (
                  <p className="mt-5 flex gap-3 rounded-2xl border-l-4 border-gold bg-gold-tint p-4 text-base">
                    <MapPin className="mt-1 size-5 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>State note:</strong> {s.stateNote}
                    </span>
                  </p>
                )}
              </section>
              {i === 1 && calc && (
                <aside className="zone-dark mt-10 flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center">
                  <GlowIcon icon={CalcIcon} dark pulse />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-semibold">Try the {calc.name}</p>
                    <p className="text-sm text-on-navy-muted">{calc.short}</p>
                  </div>
                  <Button asChild variant="gold" size="pill">
                    <Link to="/calculators/$slug" params={{ slug: calc.slug }}>
                      Open Calculator <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </aside>
              )}
              {i === 2 && <AdSlot size="inline" className="mt-10" />}
            </Fragment>
          ))}

          <div className="mt-12 grid gap-4">
            <AuthorBox contributor={guide.contributor} />
            <Disclaimer />
          </div>
        </article>

        <aside className="space-y-6 lg:order-3">
          <div className="card-light rounded-3xl p-5">
            <p className="font-display font-semibold">Related tools</p>
            <ul className="mt-2 divide-y">
              {relatedTools.map((c) => (
                <li key={c.slug}>
                  <Link to="/calculators/$slug" params={{ slug: c.slug }} className="flex min-h-12 items-center justify-between gap-2 py-2 text-sm font-medium hover:text-link">
                    {c.name} <ArrowRight className="size-4 shrink-0 text-link" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <AdSlot size="sidebar" />
        </aside>
      </Container>

      <Container className="pb-14">
        <SectionHeading title="Related guides" />
        <div className="grid gap-6 md:grid-cols-3">
          {relatedGuides.map((x) => (
            <ArticleCard key={x.slug} guide={x} />
          ))}
        </div>
        <div className="mt-12 lg:hidden">
          <SectionHeading title="Related tools" />
          <div className="grid gap-5 sm:grid-cols-2">
            {relatedTools.slice(0, 2).map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
