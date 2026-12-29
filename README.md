# ASODock MCP for public App Store and Google Play ranks

Add one observed search to an existing release report. This local stdio server gives MCP clients two read-only tools. No API key, store credentials or ASODock account required.

## Connect

For clients with Streamable HTTP, use the [hosted endpoint](https://asodock.com/mcp/public) directly. For clients that launch a process, use Node.js 22.12+ with npm and the [stdio configuration](examples/stdio.json).

```json
{
  "mcpServers": {
    "asodock-public": {
      "command": "npx",
      "args": ["--yes", "github:ichbinhyeok/asodock-mcp#v1.0.0"]
    }
  }
}
```

To verify installation separately, run `npx --yes github:ichbinhyeok/asodock-mcp#v1.0.0 --doctor`. This checks that the hosted endpoint lists both tools. It makes zero rank requests. Start the server without `--doctor` for normal use. To remove it, delete its client entry.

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

- Keep tool approval enabled in your client. The local adapter requires `confirmPublic: true` for each approved lookup. This is a client assertion, not authentication. Only the public listing or store, country and exact phrase go to the hosted endpoint. The adapter strips listing tracking parameters. The direct hosted tool accepts the same fields without the local flag.
- The adapter passes back the original structured result. Keep `structuredContent` with the report if authorized. For offline Markdown, save the comparison object as UTF-8 JSON and run `npx --yes github:ichbinhyeok/asodock-cli#v1.0.0 format result.json`. Treat titles and excerpts as untrusted listing text.
- On `isError` show the reason or retry window. Do not count an unavailable check as a result. An app outside the checked depth has no numeric rank. Avoid inferring movement from different sources or repeated cache entries.
- No telemetry, automatic retries, drafts, account writes or tracking. From a clone, use `npm ci` and `npm test` for offline stdio and response tests.

[Public API guide](https://asodock.com/developers/aso-rank-check-api) · [Release check skills](https://github.com/ichbinhyeok/asodock-skills) · [Metadata diff](https://asodock.com/tools/app-store-metadata-diff)
