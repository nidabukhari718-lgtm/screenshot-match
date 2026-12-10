import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LEGAL_PAGES } from "@/lib/site-data";
import { AuthorBox, Container, Disclaimer, PageHero, SectionHeading, ToolCard } from "./ui";
import { CALCULATORS } from "@/lib/calculators";
import { RouteNotFound } from "./RouteStates";

export function InfoPage({ slug }: { slug: string }) {
  const page = LEGAL_PAGES[slug];
  if (!page) return <RouteNotFound />;
  return (
    <>
      <PageHero crumbs={[{ label: "Home", to: "/" }, { label: page.title }]} title={page.title} />
      <Container className="max-w-4xl py-10 sm:py-14">
        <div className="card-light space-y-4 rounded-3xl p-6 text-lg leading-relaxed sm:p-10">
          {page.body.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>
        {slug === "about" && (
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="pill">
              <Link to="/tools">Explore Tools</Link>
            </Button>
            <Button asChild variant="soft" size="pill">
              <Link to="/services">See services</Link>
            </Button>
          </div>
        )}
        <div className="mt-12">
          <SectionHeading title="Popular tools" />
          <div className="grid gap-5 sm:grid-cols-2">
            {CALCULATORS.filter((c) => c.popular).slice(0, 2).map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </div>
        <div className="mt-12 grid gap-4">
          <AuthorBox />
          {slug !== "disclaimer" && <Disclaimer />}
        </div>
      </Container>
    </>
  );
}
