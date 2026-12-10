import { createFileRoute, notFound } from "@tanstack/react-router";
import { CalculatorTool } from "@/components/site/CalculatorTool";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { AdSlot, AffiliateCards, ArticleCard, AuthorBox, Container, Disclaimer, FaqList, PageHero, Pill, SectionHeading, ToolCard } from "@/components/site/ui";
import { CALCULATORS, defaultValues, getCalculator } from "@/lib/calculators";
import { formatValue } from "@/lib/format";
import { getCategory, GUIDES } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/calculators/$slug")({
  validateSearch: (search: Record<string, unknown>): { v?: string; state?: string } => ({
    ...(typeof search["v"] === "string" && search["v"] ? { v: search["v"] } : {}),
    ...(typeof search["state"] === "string" && search["state"] ? { state: search["state"] } : {}),
  }),
  loader: ({ params }) => {
    const calc = getCalculator(params.slug);
    if (!calc) throw notFound();
    return { name: calc.name, short: calc.short };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(loaderData.name, `Free ${loaderData.name.toLowerCase()}. ${loaderData.short} Instant results, formula and worked example.`)
      : [...seo("Calculator", "Real estate calculator."), { name: "robots", content: "noindex" }],
  }),
  component: ToolPage,
  notFoundComponent: RouteNotFound,
  errorComponent: RouteError,
});

function ToolPage() {
  const { slug } = Route.useParams();
  const { v, state } = Route.useSearch();
  const calc = getCalculator(slug);
  if (!calc) return <RouteNotFound />;
  const category = getCategory(calc.category);
  const example = calc.compute(defaultValues(calc));
  const related = [...CALCULATORS.filter((c) => c.category === calc.category && c.slug !== calc.slug), ...CALCULATORS.filter((c) => c.category !== calc.category && c.popular && c.slug !== calc.slug)].slice(0, 4);
  const guides = [...GUIDES.filter((x) => x.calculator === calc.slug || x.category === calc.category), ...GUIDES].filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", to: "/" }, { label: "Tools", to: "/tools" }, ...(category ? [{ label: category.name, category: category.id }] : []), { label: calc.name }]}
        title={calc.name}
        text={calc.short}
        eyebrow={<Pill tone="dark">Free tool, no signup</Pill>}
      />
      <Container className="py-8 sm:py-10">
        {/* key resets the tool when moving between calculators */}
        <CalculatorTool key={calc.slug} calc={calc} encoded={v} stateCode={state} />

        <AdSlot className="mt-10" />

        <div className="mt-10">
          <AffiliateCards />
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <section className="card-light rounded-3xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold">How it works</h2>
            <p className="tnum mt-4 overflow-x-auto rounded-2xl bg-navy px-4 py-4 font-mono text-sm text-on-navy">{calc.formula}</p>
            <p className="mt-4 text-muted-foreground">{calc.how}</p>
            <h3 className="mt-6 text-lg font-semibold">Assumptions</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
              {calc.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>
          <section className="card-light rounded-3xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Worked example</h2>
            <p className="mt-4 text-muted-foreground">Using the starting values in the calculator:</p>
            <dl className="mt-3 divide-y text-sm">
              {calc.fields.map((f) => (
                <div key={f.key} className="flex justify-between gap-4 py-2">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="tnum font-mono">{formatValue(f.def, f.kind === "money" ? "money" : f.kind === "percent" ? "percent" : f.kind === "years" ? "years" : "number")}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 rounded-xl bg-gold-tint px-3 py-3 font-semibold">
                <dt>{example.primary.label}</dt>
                <dd className="tnum font-mono">{formatValue(example.primary.value, example.primary.fmt)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <section className="mt-14">
          <SectionHeading title="Frequently asked questions" />
          <FaqList items={calc.faqs} />
        </section>

        <section className="mt-14">
          <SectionHeading title="Related calculators" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </section>

        <section className="mt-14">
          <SectionHeading title="Related guides" />
          <div className="grid gap-6 md:grid-cols-3">
            {guides.map((x) => (
              <ArticleCard key={x.slug} guide={x} />
            ))}
          </div>
        </section>

        <div className="mt-14 grid gap-4">
          <AuthorBox />
          <Disclaimer />
        </div>
      </Container>
    </>
  );
}
