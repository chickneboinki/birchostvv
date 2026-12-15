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

## Imported app
- Preserve the imported BirchOS TV pages, players, and provider paths; imports must not overwrite Cloud-generated configuration or identity modules.
- Use the generated Cloud client and owner-scoped policies for persisted account and watch-party data.
- Keep the same normalized username credential mapping in signup and sign-in; optional contact email is not a login credential.
- Keep imported media as asset pointers and reference their returned URLs; the favicon remains a real public file.

## Public Firestick catalog
- Share TMDB access through tmdb-request.server.ts; server functions and public routes call the helper directly to avoid nested RPC failures.
- The catalog exposes bounded public metadata only, with validated parameters and HTTP caching; never include account data or TMDB credentials.
- Fetch episodes for one selected season per detail request to keep payloads and provider requests bounded.
- The Android client remains a dedicated source deliverable, not a second app embedded in the web project.
- Keep updater release metadata in app-version.server.ts with validated atomic environment overrides; advertise only a verified released APK so version codes and downloads stay aligned.

- The dedicated Android VOD player resolves bounded direct provider sources for native playback, tries alternate streams on failure, then exposes embed fallback; web-player defaults stay unchanged for Android-only requests.
- The Android repository signs release builds only with permanent GitHub Actions signing secrets and verifies the APK certificate; never regenerate the key or fall back to debug signing, so subsequent installations remain compatible.
