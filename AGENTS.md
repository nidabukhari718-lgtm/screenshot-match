<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Calculators are data: add one entry to `src/lib/calculators.ts` (fields + pure `compute`) and an icon in `src/lib/site-data.ts`; the `/calculators/$slug` template renders it. Why: one template for every tool page.
- Keep `src/lib/calculators.ts` free of React and icon imports. Why: the math is unit-tested in `src/test/calculators.test.ts`.
- Guides, services and hubs are data in `src/lib/site-data.ts` rendered by one route template each. Move guides to a database table before the list grows beyond a few dozen. Why: text in code files counts against server memory.
- Charts are the hand-written SVG components in `src/components/site/charts.tsx`; do not add a chart library to tool pages. Why: page speed.
- Colors, fonts and effects come from tokens/utilities in `src/styles.css` (`zone-dark`, `glow-ring`, `glow-card`, `glass`, `card-light`, `card-dark`); no raw color classes in components.
- Public forms submit through server functions in `src/lib/leads.functions.ts`, which insert with the admin client; the tables have no visitor-facing policies. Why: visitors must never read submissions.
- Consent goes through `src/lib/consent.ts` only; the Consent Mode defaults script stays the first `head().scripts` entry in `__root.tsx`.
- Shareable calculator state lives in the `v` search param (`key:value,key:value`), plus optional `state`.
