import { createFileRoute } from "@tanstack/react-router";
import { Container, Disclaimer, PageHero, SectionHeading, ServiceCard } from "@/components/site/ui";
import { SERVICES } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/")({
  head: () => ({ meta: seo("Real Estate Services", "Get matched with a real estate agent, lender or home inspector, request a property analysis, or work with us as an advertiser or writer.") }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Home", to: "/" }, { label: "Services" }]} title="Services" text="When the numbers work, take the next step with the right help." />
      <Container className="py-10 sm:py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.filter((s) => !s.partner).map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
        <div className="mt-14">
          <SectionHeading title="Work with us" text="Guest posts and advertising for real estate brands and writers." />
          <div className="grid gap-6 sm:grid-cols-2">
            {SERVICES.filter((s) => s.partner).map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </div>
        </div>
        <Disclaimer className="mt-12" />
      </Container>
    </>
  );
}
