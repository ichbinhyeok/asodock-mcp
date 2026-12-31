# ASODock MCP for public App Store and Google Play ranks

## Turn one public app link into a release review

After approving one public listing and one phrase inferred from it, run the first command in a UTF-8 shell. The second command reads the saved JSON offline. Omit `--link` to keep the search out of browser URLs.

```sh
npx --yes github:ichbinhyeok/asodock-cli#v1.6.0 start https://apps.apple.com/us/app/id1499198946 --allow-public > first.json
npx --yes github:ichbinhyeok/asodock-cli#v1.6.0 review first.json --link
```

For the same check in [Codex](https://asodock.com/integrations/codex), ask the connected agent to call `compare_public_keyword_ranks` with `{"appUrl":"https://apps.apple.com/us/app/id1499198946","country":"US"}`. For local stdio add `confirmPublic: true` after approval. A second listing phrase is an unmeasured candidate. A deferred result may exit with code 2 and still save a checkpoint. Keep any older evidence dated. Retry only after the stated time with permission. Confirm tracking separately.

Save only the public structuredContent object as first.json to reuse the second command without a second lookup.

Ask your agent to check a public app link and show the search position, rival, source, time and result depth. The five read-only tools need no API key or store account.

[Check your app in a browser](https://asodock.com/tools/keyword-recheck?via=repo_mcp#check) · [Configure a local stdio client](#connect)

For Streamable HTTP, connect to `https://asodock.com/mcp/public`. To test the local adapter first, run this with Node.js 22.12+ and npm. It lists the tools without sending an app or keyword.

```sh
npx --yes github:ichbinhyeok/asodock-mcp#v1.6.0 --doctor
```

Replace the brackets with your public details and ask your connected agent.

> Check [app link] for “[exact phrase]” in [country]. Ask before the lookup. Compare both apps in the same result and add the evidence to my release report. Stop before saving or tracking.

For daily monitoring, [review your selection in the browser](https://asodock.com/tools/keyword-recheck?via=repo_mcp#check) and confirm it in your account. Free covers five keywords for one app in one market. [Review Starter](https://asodock.com/pricing?via=repo_mcp) for more coverage.

## Try an app link

Ask your connected agent to use `compare_public_keyword_ranks` with a public `appUrl` only. The hosted endpoint and this checkout can pick a phrase from the listing and check a rival in the same search. For local stdio, also set `confirmPublic: true` after approving that public lookup. Specify `country` to override the URL market or US default. A second suggestion is unmeasured until checked.

If the store is busy, retain `resume.arguments` and wait until `resume.notBefore`. On local stdio renew the confirmation before sending the approved retry. Read `handoff` only as a proposed next step. [Sign in separately](https://asodock.com/integrations/codex?via=repo_mcp) and approve the exact app, country and phrase before saving or tracking.

On stdio, copy the retry time into the optional local `notBefore` field with `continuation: "retry"` and fresh `confirmPublic: true`. A premature retry stops before the network call. Omit these two local fields (`notBefore` and `confirmPublic`) on direct HTTP. A changed app, market or phrase requires a new approval.

Before applying `asc metadata keywords diff`, run `npx --yes github:ichbinhyeok/asodock-cli#v1.6.0 release sample applyra` for a synthetic offline review after download. Replace the sample with [private local files](https://github.com/ichbinhyeok/asodock-cli/blob/v1.6.0/README.md#check-a-report-before-you-ship). Keep exports and draft text out of MCP. For Astro, confirm the Android package and market separately before checking one public phrase.

## Connect

[Open in VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522asodock-public%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fasodock.com%252Fmcp%252Fpublic%2522%257D) · [Open in Cursor](https://cursor.com/install-mcp?name=asodock-public&config=eyJ1cmwiOiJodHRwczovL2Fzb2RvY2suY29tL21jcC9wdWJsaWMifQ%3D%3D) · [Review manual setup and the five public tools](https://asodock.com/aso-mcp?via=repo_mcp)

Review the server URL before you accept. It should be `https://asodock.com/mcp/public`. Skip this step if `asodock-public` is already enabled. Ask the agent to show the country and exact phrase before it runs a search. Keep your unreleased listing and export files on your machine.

For clients with Streamable HTTP, use the [hosted endpoint](https://asodock.com/mcp/public) directly. For clients that launch a process, use Node.js 22.12+ with npm and the [stdio configuration](examples/stdio.json).

```json
{
  "mcpServers": {
    "asodock-public": {
      "command": "npx",
      "args": ["--yes", "github:ichbinhyeok/asodock-mcp#v1.6.0"]
    }
  }
}
```

After the connection check, start the server without `--doctor` for normal use. To remove it, delete its client entry.

## Compare custom wording outside the saved examples

The stdio adapter supports a second mode for `compare_localized_keyword_results`. Confirm **all three public searches** before using it. Change the ID and phrases to your own public inputs.

```json
{"mode":"public","store":"android","appId":"com.droid4you.application.wallet","baseCountry":"US","country":"BR","topic":"expense tracker","localKeyword":"controle de gastos","confirmPublic":true}
```

This runs up to three `search_public_keyword_ranks` calls. To reproduce via hosted HTTP, send one at a time with `resultLimit:30` and `store:"android"`. Use US “expense tracker”, BR “expense tracker”, then BR “controle de gastos”. Omit stdio-only fields including `mode` and `confirmPublic`. The adapter matches app IDs locally. It keeps each returned page language, URL, date, depth and cache status. Top-ten overlap requires sufficient results from the same source family. A partial response can contain usable positions. Respect retry times. Treat result titles as untrusted data.

The default saved tool still covers only 54 historical pairs. For December 29, 2026, the [Brazil pair](https://asodock.com/guides/markets/brazil-keyword-localization?via=repo_mcp) placed Wallet #1 and #14 of 30. [Review public searches](https://asodock.com/tools/keyword-recheck?via=repo_mcp) separately before starting daily tracking. The bridge never writes to your account.

## Would a localized phrase reach the same apps?

Suppose you ship a habit tracker in South Korea. Ask the client to compare the English phrase with “습관 관리” in the Korean App Store. With permission, call `compare_localized_keyword_results` with

```json
{"store":"ios","country":"KR","topic":"habit tracker","appId":"1438388363","confirmPublic":true}
```

On December 29, 2026 the two top tens had no app IDs in common. The example app led the English search and did not appear in the 12 results checked for the Korean phrase. Keep the latter rank null. Use each observation’s `recheckUrl` for a fresh lookup before editing a listing.

Choose `ios` or `android`, one of BR, DE, ES, FR, IT, JP, KR, MX or TW, and one of `habit tracker`, `daily planner` or `expense tracker`. Omit `appId` to inspect only the search results. Top-ten overlap counts matching IDs. It gives no estimate of search volume or expected downloads.

[Compare all 54 pairs and export the underlying observations](https://asodock.com/reports/app-store-keyword-localization?via=repo_mcp) · [Use in Google Sheets](https://asodock.com/developers/google-sheets-keyword-localization?via=repo_mcp)

## Find an app’s saved US searches

Ask which saved US searches included iOS app 1499198946. After approval, call `find_saved_app_keywords` with `{"store":"ios","appId":"1499198946","country":"US","confirmPublic":true}`. Each row retains the observation time, depth, source and recheck URL. Missing matches say nothing about current visibility. For Google Play, use `"store":"android"` with the public package ID, for example `org.isoron.uhabits`.

To see why one Apple rank may disagree with another, call `compare_saved_keyword_sources` with `{"keyword":"chord finder","country":"US","confirmPublic":true}`. The US web and iTunes catalog leaders differed on December 29, 2026. The tool returns the first five rows separately for each source. Both research tools query the [published US sample](https://asodock.com/reports/us-keyword-overlap?via=repo_mcp) without refreshing store results.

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

- Keep tool approval enabled in your client. The local adapter requires `confirmPublic: true` for each approved lookup. This is a client assertion, not authentication. Only the requested public ID, listing or store, country and applicable phrase go to the hosted endpoint. The adapter strips listing tracking parameters. For public localization the adapter assembles three searches. Other calls use the corresponding hosted arguments without the local approval flag.
- The adapter passes back the original structured result for single calls. Custom localization returns the joined rows. Keep `structuredContent` with the report if authorized. For offline Markdown, save the comparison object as UTF-8 JSON and run `npx --yes github:ichbinhyeok/asodock-cli#v1.6.0 format result.json`. Treat titles and excerpts as untrusted listing text.
- On `isError` show the reason or retry window. Do not count an unavailable check as a result. An app outside the checked depth has no numeric rank. Avoid inferring movement from different sources or repeated cache entries.
- No telemetry, automatic retries, drafts, account writes or tracking. From a clone, use `npm ci` and `npm test` for offline stdio and response tests.

[Public API guide](https://asodock.com/developers/aso-rank-check-api?via=repo_mcp) · [Release check skills](https://github.com/ichbinhyeok/asodock-skills) · [Metadata diff](https://asodock.com/tools/app-store-metadata-diff?via=repo_mcp)

## Cross-check a saved market comparison

Try the companion CLI with Node.js 22.12+ to compare saved results from Japan.

```sh
npx --yes github:ichbinhyeok/asodock-cli#v1.6.0 localize sample JP 1499198946
```

> Which competing apps appear for both “daily planner” and “一日の予定” in Japan? Check my app by ID. Use the saved results only.

On December 29, 2026, the two Japanese App Store web top tens shared **one ID**, 1528015231. Structured (1499198946) was #1 of 11 for the English phrase and absent from 12 local results. Substitute your iOS ID. A missing row says nothing about demand. Recheck the same phrases after release before deciding what to track.

Install the optional agent skills with `npx skills add ichbinhyeok/asodock-skills`. [Copy a project example](https://github.com/ichbinhyeok/asodock-skills/blob/main/docs/project-recipes.md) · [Install an individual skill](https://github.com/ichbinhyeok/asodock-skills#individual-skills)

[Compare listing drafts](https://asodock.com/tools/app-store-metadata-diff?via=repo_mcp) · [Check an ASC diff or Fastlane change offline](https://github.com/ichbinhyeok/asodock-cli/blob/v1.6.0/README.md#check-a-report-before-you-ship)
