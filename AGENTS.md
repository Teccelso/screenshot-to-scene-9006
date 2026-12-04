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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep DOOH types, scheduling, seed data, and browser persistence behind a feature-level store so a future database adapter can replace local persistence without rewriting views.
- Render admin content in individually named routes sharing a feature shell; keep the player outside that shell for an uninterrupted display.
- Record Proof-of-Play only after a scheduled, approved media item completes, and update the selected device heartbeat while its player is running.

## Routing
- Each admin page and the player is a thin file in src/routes that renders a view from src/features/dooh; search params (campanhas `novo`, player `device`) are validated in the route file. Why: every Link target must exist as a typed route, and views stay reusable.
- DataProvider and the Toaster wrap the Outlet in __root.tsx. Why: local data loads once for every page, player included.
