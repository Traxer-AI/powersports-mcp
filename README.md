# `@traxer/powersports-mcp` (`ai.traxer/powersports-mcp`)

Deterministic powersports truth via the Model Context Protocol (MCP) — **8 tools**, 1:1 parity with the Traxer OpenAPI `3.1.0` REST API (`https://www.traxer.ai/openapi/traxer-powersports-v1.json`):

1. **`resolve_powersports_machine`** (`POST /api/v1/identity/resolve`, scope `identity:read`) — Canonical ATV & UTV identity (plus snowmobile & personal watercraft catalog IDs) by `configurationId`, 17-char `vin`/`pin`, `hin`, `oemModelCode`, or `year`/`make`/`model`/`trim` (`14,731+` published configurations; never silently collapses sibling trims).
2. **`get_verified_machine_specs`** (`GET /api/v1/machines/specs`, scope `specs:read`) — SHA-256-verified first-party OEM fluid capacities, tire pressures, spark-plug gaps, and fastener torques (`12,382+` verified claims across `2,309` ATV/UTV configurations; unpopulated configs fail closed).
3. **`get_oem_maintenance_schedule`** (`GET /api/v1/machines/maintenance-schedule`, scope `maintenance:read`) — Deterministic OEM hour/mile/month maintenance intervals (`dueNow`, `upcoming`, `fullSchedule`) with `normal` vs. `severe` duty-cycle rules and fail-closed safety guards (`482+` verified maintenance task rows across `256` configs).
4. **`verify_consumable_and_belt_fitment`** (`POST /api/v1/fitment/consumables`, scope `fitment:read`) — First-party OEM fluid, spark plug, and battery fitment (`3,825+` verified rows across `1,266` configurations) with HD/non-HD trim guards. Schema-supported assemblies: `drive_belt`, `engine_oil`, `oil_filter`, `oil_change_kit`, `air_filter`, `spark_plug`, `coolant`, `transmission_fluid`, `front_gearcase_fluid`, `rear_gearcase_fluid`, `brake_fluid`, `brake_pad_front`, `brake_pad_rear`, `battery` *(primarily fluids, plugs & batteries today; unpopulated config/assembly pairs fail closed with `abstained: true`)*.
5. **`check_machine_recalls`** (`GET /api/v1/machines/recalls`, scope `recalls:read`) — Official U.S. Government CPSC off-road safety recall campaigns (`120+` distinct CPSC recall campaigns / `996` catalog recall mappings across `3,432` recall-verified configurations; U.S.-only scope) with honest `recallSyncCoverage` metadata (Canada / Transport Canada, EU, and USCG-regulated watercraft fail closed).
6. **`retrieve_oem_manual_passages`** (`POST /api/v1/manuals/retrieve`, scope `manuals:read`) — IP-safe, citation-only OEM Owner's Manual lookup (`1,542+` indexed passages across `1,414` unique deduplicated OEM owner's manuals; hard-locked to `citation_only` on public keys — returns bibliographic page/section citations, extracted numeric parameters, SHA-256 hashes, and official OEM portal links with zero verbatim prose redistribution; FSMs fail closed).
7. **`triage_powersports_symptom`** (`POST /api/v1/diagnostics/triage`, scope `diagnostics:read`) — Safety-gated Shop-Foreman diagnostic triage with immediate life-safety stop detection, ranked probable causes, OEM fault-code (`dtcCode`) routing, OEM-grounded ordered diagnostic plans, and targeted disambiguation.
8. **`diagnose_vehicle_issue`** (`POST /api/v1/diagnostics/reason`, scope `diagnostics:read`) — Zero-LLM multi-step OEM diagnostic intelligence engine across major ATV/UTV OEMs (`Symptom -> Ordered OEM Test (real thresholds) -> Finding Evaluation & Branching -> Verified Repair & Fitment`), with strict 3-tier epistemic gating (`probable_oem_diagnostic`, `unsupported_abstention`, and staged `confirmed_oem_and_outcome`) and fail-closed safety guards for EVs, PWCs, diesels, snowmobiles, motorcycles, and 2-strokes.

Every tool returns a structured deterministic envelope (`$0.00` marginal LLM cost, `135–365ms` warm deterministic lookup, fail-closed abstention over hallucination, `sponsored: false` commercial neutrality enforced). All 8 tools support `responseFormat: "concise" | "detailed"` (MCP defaults to `"concise"` to save agent context tokens).

## Free Sandbox Tier (`$0 / mo`, All 8 Tools + `provenance:urls`)

Issue a free instant `trx_test_*` sandbox key at **https://www.traxer.ai/developers** — **$0/mo**, **1,000 calls/mo**, **15 req/min**, **all 8 tools + direct `provenance:urls` unlocked** (zero scope lockouts).

> **API Key Security:** Never paste your Traxer API key (`trx_live_*` or `trx_test_*`) into third-party web playgrounds, directory testers, or hosted proxy sites. Always connect directly to `https://www.traxer.ai/api/v1/mcp` from your own MCP client or local `npx @traxer/powersports-mcp` process. If you ever paste a key into a third-party site, revoke and rotate it immediately at https://www.traxer.ai/developers.

## Option A: Zero-Install Hosted Remote MCP (Live Now — Recommended)

Connect Claude Desktop, Claude Code, Cursor, Windsurf, or any Streamable-HTTP MCP (`2025-06-18`) client directly today (supports unauthenticated `initialize`, `ping`, `tools/list`, `resources/list`, and `resources/templates/list` discovery):

```json
{
  "mcpServers": {
    "traxer-powersports": {
      "url": "https://www.traxer.ai/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer trx_test_YOUR_KEY"
      }
    }
  }
}
```

## Option B: Local Stdio MCP Wrapper (`@traxer/powersports-mcp`)

The Hosted Remote MCP endpoint above is live in production now with zero installation. For stdio-only MCP clients, run `@traxer/powersports-mcp` directly via `npx`:

```json
{
  "mcpServers": {
    "traxer-powersports": {
      "command": "npx",
      "args": ["-y", "@traxer/powersports-mcp"],
      "env": {
        "TRAXER_API_KEY": "trx_test_YOUR_KEY"
      }
    }
  }
}
```

## Machine-Readable Discovery

- **Developer Console & Free Keys:** https://www.traxer.ai/developers
- **Hosted Remote MCP (`streamable-http`):** https://www.traxer.ai/api/v1/mcp
- **MCP Discovery Manifest:** https://www.traxer.ai/.well-known/mcp.json
- **SEP-1649 Server Card:** https://www.traxer.ai/.well-known/mcp/server-card.json
- **OpenAPI `3.1.0` Spec:** https://www.traxer.ai/openapi/traxer-powersports-v1.json
- **LLM Reference:** https://www.traxer.ai/llms-full.txt

## License, Legal & Non-Affiliation

This thin stdio wrapper package is MIT-licensed; all Traxer API & MCP data outputs are governed by https://www.traxer.ai/openapi/TERMS.md. Independent nominative reference service. Not affiliated with, sponsored by, or endorsed by any OEM.
