import { createFileRoute } from "@tanstack/react-router";
import { AdSlot, ArticleCard, Container, Disclaimer, PageHero, SectionHeading, ToolCard } from "@/components/site/ui";
import { CALCULATORS } from "@/lib/calculators";
import { GUIDES } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/guides/")({
  head: () => ({ meta: seo("Real Estate Guides", "Plain-English guides to mortgages, affordability, closing costs, rentals and property investing in the US.") }),
  component: GuidesPage,
});

function GuidesPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Home", to: "/" }, { label: "Guides" }]} title="Real estate guides" text="Plain-English explainers. Every guide links to the calculator that puts it into practice." />
      <Container className="py-10 sm:py-14">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((x) => (
            <ArticleCard key={x.slug} guide={x} />
          ))}
        </div>
        <AdSlot className="mt-12" />
        <div className="mt-14">
          <SectionHeading title="Popular tools" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CALCULATORS.filter((c) => c.popular).slice(0, 4).map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </div>
        <Disclaimer className="mt-12" />
      </Container>
    </>
  );
}
