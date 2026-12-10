import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AdSlot, ArticleCard, Container, Disclaimer, PageHero, SectionHeading, ToolCard } from "@/components/site/ui";
import { CALCULATORS } from "@/lib/calculators";
import { CATEGORIES, GUIDES, TOOL_COUNT } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/tools/")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => (typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {}),
  head: () => ({ meta: seo("All Real Estate Calculators", "Browse every free real estate calculator: mortgage, affordability, rental, investment, closing costs, refinance and more.") }),
  component: ToolsPage,
});

function ToolsPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const words = (q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const tools = CALCULATORS.filter((c) => words.every((w) => `${c.name} ${c.short}`.toLowerCase().includes(w)));

  return (
    <>
      <PageHero crumbs={[{ label: "Home", to: "/" }, { label: "Tools" }]} title="All real estate calculators" text={`${TOOL_COUNT} free tools across ${CATEGORIES.length} hubs. Every one shows its formula and assumptions.`} />
      <Container className="py-10 sm:py-14">
        <label htmlFor="tool-filter" className="sr-only">
          Filter tools
        </label>
        <div className="card-light flex min-h-14 items-center gap-3 rounded-full px-5">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            id="tool-filter"
            type="search"
            value={q ?? ""}
            onChange={(e) => void navigate({ to: ".", search: e.target.value ? { q: e.target.value } : {}, replace: true })}
            placeholder="Filter tools, e.g. mortgage, rent, closing"
            className="min-h-12 w-full min-w-0 bg-transparent outline-hidden"
          />
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link to="/tools/$category" params={{ category: c.id }} className="inline-flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-sm font-medium hover:bg-secondary">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-muted-foreground" role="status">
          Showing {tools.length} of {TOOL_COUNT} tools
        </p>
        {tools.length === 0 ? (
          <p className="card-light mt-4 rounded-3xl p-8 text-center text-muted-foreground">No tools match that search. Try a shorter word.</p>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        )}

        <AdSlot className="mt-12" />

        <div className="mt-14">
          <SectionHeading title="Top guides" />
          <div className="grid gap-6 md:grid-cols-3">
            {GUIDES.slice(0, 3).map((x) => (
              <ArticleCard key={x.slug} guide={x} />
            ))}
          </div>
        </div>
        <Disclaimer className="mt-12" />
      </Container>
    </>
  );
}
