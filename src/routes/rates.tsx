import { createFileRoute, Link } from "@tanstack/react-router";
import { AdSlot, AffiliateCards, ArrowLabel, AuthorBox, Container, DataTable, Disclaimer, PageHero, SectionHeading, ToolCard } from "@/components/site/ui";
import { CALCULATORS } from "@/lib/calculators";
import { RATES, RATES_AS_OF } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/rates")({
  head: () => ({ meta: seo("Mortgage Rates Snapshot", "A dated snapshot of sample US mortgage rates by loan type, with calculators to see what each rate means for your payment.") }),
  component: RatesPage,
});

function RatesPage() {
  const tools = CALCULATORS.filter((c) => ["mortgage-payment", "refinance-break-even", "home-affordability", "extra-payment"].includes(c.slug));
  return (
    <>
      <PageHero crumbs={[{ label: "Home", to: "/" }, { label: "Rates" }]} title="Mortgage rates snapshot" text={`Sample national averages as of ${RATES_AS_OF}.`} />
      <Container className="py-10 sm:py-14">
        <DataTable
          head={["Loan type", "Rate", "APR", "Change"]}
          rows={RATES.map((r) => [r.product, `${r.rate.toFixed(2)}%`, `${r.apr.toFixed(2)}%`, r.change === 0 ? "0.00" : `${r.change > 0 ? "+" : ""}${r.change.toFixed(2)}`])}
        />
        <p className="mt-3 text-sm text-muted-foreground">
          Illustrative sample figures dated {RATES_AS_OF}. Not an offer to lend. Your rate depends on credit score, down payment, loan type, points and location.
        </p>
        <Link to="/calculators/$slug" params={{ slug: "mortgage-payment" }} className="mt-2 inline-block">
          <ArrowLabel>See what a rate means for your payment</ArrowLabel>
        </Link>

        <AdSlot className="mt-10" />
        <div className="mt-10">
          <AffiliateCards />
        </div>

        <div className="mt-14">
          <SectionHeading title="Put a rate to work" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((c) => (
              <ToolCard key={c.slug} calc={c} />
            ))}
          </div>
        </div>
        <div className="mt-14 grid gap-4">
          <AuthorBox />
          <Disclaimer />
        </div>
      </Container>
    </>
  );
}
