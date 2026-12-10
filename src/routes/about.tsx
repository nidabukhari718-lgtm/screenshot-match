import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/site/InfoPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: seo("About", "CrazyEstateTools is a tool-first real estate hub for US home buyers, sellers, landlords and investors.") }),
  component: () => <InfoPage slug="about" />,
});
