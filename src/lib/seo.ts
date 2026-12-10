/** Per-route head meta. Every content route calls this from its own head(). */
export function seo(title: string, description: string) {
  const full = `${title} | CrazyEstateTools`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
