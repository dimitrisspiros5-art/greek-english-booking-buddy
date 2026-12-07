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
- Keep the four booking screens as separate typed TanStack routes with shared client context; demo appointments live only in memory and require no backend or browser storage.
- Keep booking availability, totals and submission validation in the browser-safe booking module so the same rules can be unit tested.
- Derive slots, closed-date guards and demo occupancy from the shared booking module for both booking and rescheduling; measure the empty-availability horizon in calendar days to avoid month-boundary and DST inconsistencies.
- Define visual roles and reusable layout styles in the global design system, and use Button variants for booking selections and actions.
- Use the shared accessible Dialog for the full date picker, with a localized close control and an inert quick-date view while open, so focus and date selection stay exclusive.
- Keep a draft date inside the calendar until Apply is pressed; hide outside-month days and use a full-width footer so month navigation and cancellation cannot alter the booking accidentally.
- Keep text-size preferences in the shared in-memory context and synchronize language and text-scale attributes on the document; this keeps all screens and portaled calendars consistent without storing demo data.
