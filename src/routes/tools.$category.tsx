import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { AdSlot, ArrowLabel, ArticleCard, Container, Disclaimer, GlowIcon, PageHero, SectionHeading, ToolCard } from "@/components/site/ui";
import { CALCULATORS } from "@/lib/calculators";
import { CATEGORIES, getCategory, GUIDES } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/tools/$category")({
  loader: ({ params }) => {
    const category = getCategory(params.category);
    if (!category) throw notFound();
    return { name: category.name, blurb: category.blurb };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(`${loaderData.name} Calculators`, `Free ${loaderData.name.toLowerCase()} calculators. ${loaderData.blurb}`)
      : [...seo("Tool hub", "Real estate calculators."), { name: "robots", content: "noindex" }],
  }),
  component: HubPage,
  notFoundComponent: RouteNotFound,
  errorComponent: RouteError,
});

function HubPage() {
  const { category: id } = Route.useParams();
  const category = getCategory(id);
  if (!category) return <RouteNotFound />;
  const tools = CALCULATORS.filter((c) => c.category === category.id);
  const guides = GUIDES.filter((x) => x.category === category.id);
  const topGuides = guides.length > 0 ? guides : GUIDES.slice(0, 3);
  const others = CATEGORIES.filter((c) => c.id !== category.id);

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", to: "/" }, { label: "Tools", to: "/tools" }, { label: category.name }]}
        title={`${category.name} calculators`}
        text={category.blurb}
      />
      <Container className="py-10 sm:py-14">
        <div className="card-light flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
          <GlowIcon icon={category.icon} className="size-14" />
          <p className="text-muted-foreground">
            {tools.length} {tools.length === 1 ? "tool" : "tools"} in this hub. Each one updates as you type and explains the formula it uses, so you can check the math yourself.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((c) => (
            <ToolCard key={c.slug} calc={c} />
          ))}
        </div>

        <AdSlot className="mt-12" />

        <div className="mt-14">
          <SectionHeading title="Top guides" action={<Link to="/guides"><ArrowLabel>All guides</ArrowLabel></Link>} />
          <div className="grid gap-6 md:grid-cols-3">
            {topGuides.map((x) => (
              <ArticleCard key={x.slug} guide={x} />
            ))}
          </div>
        </div>

        <div className="mt-14">
          <SectionHeading title="Other tool hubs" />
          <ul className="flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.id}>
                <Link to="/tools/$category" params={{ category: c.id }} className="inline-flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-sm font-medium hover:bg-secondary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Disclaimer className="mt-12" />
      </Container>
    </>
  );
}
