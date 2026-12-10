import { createFileRoute, notFound } from "@tanstack/react-router";
import { InfoPage } from "@/components/site/InfoPage";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { LEGAL_PAGES } from "@/lib/site-data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/legal/$slug")({
  loader: ({ params }) => {
    const page = LEGAL_PAGES[params.slug];
    if (!page || params.slug === "about") throw notFound();
    return { title: page.title, first: page.body[0] ?? "" };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? seo(loaderData.title, loaderData.first.slice(0, 155)) : [...seo("Legal", "Legal information."), { name: "robots", content: "noindex" }],
  }),
  component: LegalPage,
  notFoundComponent: RouteNotFound,
  errorComponent: RouteError,
});

function LegalPage() {
  const { slug } = Route.useParams();
  return <InfoPage slug={slug} />;
}
