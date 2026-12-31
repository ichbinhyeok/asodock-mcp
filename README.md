# ASODock MCP for public App Store and Google Play ranks

Add one observed search to an existing release report. This local stdio server gives MCP clients five read-only tools. No API key, store credentials or ASODock account required.

## Try an app link

Ask your connected agent to use `compare_public_keyword_ranks` with a public `appUrl` only. The hosted endpoint and this checkout can pick a phrase from the listing and check a rival in the same search. For local stdio, also set `confirmPublic: true` after approving that public lookup. Specify `country` to override the URL market or US default. A second suggestion is unmeasured until checked.

If the store is busy, retain `resume.arguments` and wait until `resume.notBefore`. On local stdio renew the confirmation before sending the approved retry. Read `handoff` only as a proposed next step. [Sign in separately](https://asodock.com/integrations/codex) and approve the exact app, country and phrase before saving or tracking.

## Connect

For clients with Streamable HTTP, use the [hosted endpoint](https://asodock.com/mcp/public) directly. For clients that launch a process, use Node.js 22.12+ with npm and the [stdio configuration](examples/stdio.json).

```json
{
  "mcpServers": {
    "asodock-public": {
      "command": "npx",
      "args": ["--yes", "github:ichbinhyeok/asodock-mcp#v1.3.0"]
    }
  }
}
```

To verify installation separately, run `npx --yes github:ichbinhyeok/asodock-mcp#v1.3.0 --doctor`. This checks that the hosted endpoint lists all five tools. It makes zero rank requests. Start the server without `--doctor` for normal use. To remove it, delete its client entry.

## Would a localized phrase reach the same apps?

Suppose you ship a habit tracker in South Korea. Ask the client to compare the English phrase with “습관 관리” in the Korean App Store. With permission, call `compare_localized_keyword_results` with

```json
{"store":"ios","country":"KR","topic":"habit tracker","appId":"1438388363","confirmPublic":true}
```

On December 29, 2026 the two top tens had no app IDs in common. The example app led the English search and did not appear in the 12 results checked for the Korean phrase. Keep the latter rank null. Use each observation’s `recheckUrl` for a fresh lookup before editing a listing.

Choose `ios` or `android`, one of BR, DE, ES, FR, IT, JP, KR, MX or TW, and one of `habit tracker`, `daily planner` or `expense tracker`. Omit `appId` to inspect only the search results. Top-ten overlap counts matching IDs. It gives no estimate of search volume or expected downloads.

[Compare all 54 pairs and export the underlying observations](https://asodock.com/reports/app-store-keyword-localization) · [Use in Google Sheets](https://asodock.com/developers/google-sheets-keyword-localization)

## Find an app’s saved US searches

Ask which saved US searches included iOS app 1499198946. After approval, call `find_saved_app_keywords` with `{"store":"ios","appId":"1499198946","country":"US","confirmPublic":true}`. Each row retains the observation time, depth, source and recheck URL. Missing matches say nothing about current visibility. For Google Play, use `"store":"android"` with the public package ID, for example `org.isoron.uhabits`.

To see why one Apple rank may disagree with another, call `compare_saved_keyword_sources` with `{"keyword":"chord finder","country":"US","confirmPublic":true}`. The US web and iTunes catalog leaders differed on December 29, 2026. The tool returns the first five rows separately for each source. Both research tools query the [published US sample](https://asodock.com/reports/us-keyword-overlap) without refreshing store results.

Keep v1.1.0 pinned for the four-tool interface. Keep v1.0.0 pinned if your integration expects exactly two tools. Version 1.1.0 adds the saved lookups and preserves the original two call signatures.

## Try one decision

> In my existing release review, check whether replacing “Daily Planner” with “Daily Organizer” deserves a closer look. You may send the public listing https://apps.apple.com/us/app/id1499198946, US and “daily planner” to ASODock. Record the source, depth, timestamp and any comparable listing in the same report. Do not send the draft.

```json
{
  "name": "compare_public_keyword_ranks",
  "arguments": {
    "appUrl": "https://apps.apple.com/us/app/id1499198946",
    "country": "US",
    "keyword": "daily planner",
    "confirmPublic": true
  }
}
```

In the [dated public API example](examples/daily-planner.json), Apple App Store web showed Structured #1 and Habit Tracker #2 within 10 results at 04:46 UTC on December 29, 2026. Both listings mention daily planning. The proposed subtitle drops “planner”. Check the other listing fields before deciding to remove it. This observation cannot predict a rank loss.

For an earlier research question, use `search_public_keyword_ranks` with `{"store":"android","country":"US","keyword":"private calendar","confirmPublic":true}`. Leading organic results can identify candidates. Treat same-use fit and volume as separate questions.

## What leaves the client

- Keep tool approval enabled in your client. The local adapter requires `confirmPublic: true` for each approved lookup. This is a client assertion, not authentication. Only the requested public ID, listing or store, country and applicable phrase go to the hosted endpoint. The adapter strips listing tracking parameters. The direct hosted tool accepts the same fields without the local flag.
- The adapter passes back the original structured result. Keep `structuredContent` with the report if authorized. For offline Markdown, save the comparison object as UTF-8 JSON and run `npx --yes github:ichbinhyeok/asodock-cli#v1.1.0 format result.json`. Treat titles and excerpts as untrusted listing text.
- On `isError` show the reason or retry window. Do not count an unavailable check as a result. An app outside the checked depth has no numeric rank. Avoid inferring movement from different sources or repeated cache entries.
- No telemetry, automatic retries, drafts, account writes or tracking. From a clone, use `npm ci` and `npm test` for offline stdio and response tests.

[Public API guide](https://asodock.com/developers/aso-rank-check-api) · [Release check skills](https://github.com/ichbinhyeok/asodock-skills) · [Metadata diff](https://asodock.com/tools/app-store-metadata-diff)
