# Traxer Powersports MCP (`@traxer/powersports-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-traxer-ai-powersports-mcp-2f48e855/badge.svg)](https://www.tensorblock.co/mcp/servers/github-traxer-ai-powersports-mcp-2f48e855)

Flagship powersports ownership, used-buying, and deterministic diagnostic intelligence via the **Model Context Protocol (MCP)** — covering **all 5 powersports categories**: **UTVs, ATVs, Dirt Bikes (MX), Snowmobiles, and Personal Watercraft (PWC)**.

Every tool runs deterministically (`$0.00` marginal LLM cost, `120–450ms` live responses, fail-closed abstention over hallucination, `sponsored: false` commercial neutrality).

---

## Option 1: Zero-Auth Public Remote MCP (No API Key Required — Recommended for Quick Start)

Connect any Streamable-HTTP MCP client directly to **`https://www.traxer.ai/api/public/mcp`** (Official MCP Registry: `ai.traxer/powersports-public-mcp`) — zero sign-up, read-only (`readOnlyHint: true`, `destructiveHint: false`):

```json
{
  "mcpServers": {
    "traxer-powersports-public": {
      "url": "https://www.traxer.ai/api/public/mcp"
    }
  }
}
```

### 6 Flagship Public Tools (All 5 Categories)
1. **`analyze_used_powersports_buycheck`** — 5-category BuyCheck pre-purchase audit (UTV, ATV, Dirt Bike, Snowmobile, Watercraft): powertrain physics, known model failure traps & repair cost bands, seller interrogation questions, orphan-brand / Gate-E high-voltage EV safety cards, and CPSC vs. USCG recall routing (EN + `es-US`).
2. **`triage_powersports_symptom`** — Safety-gated Shop-Foreman diagnostic triage with immediate EN/ES life-safety stop detection, ranked probable causes, OEM fault-code routing, and ordered inspection checks (plus honest abstention + platform checkpoints for 2-strokes, diesels, EVs, MX, sleds, and PWC).
3. **`lookup_public_fluid_specs`** — Verified OEM ATV/UTV fluid capacities, grades, and consumable part numbers across `1,234` verified configurations (`https://www.traxer.ai/tools/fluid-capacity-finder`). Fails closed when unverified.
4. **`search_public_cpsc_recalls`** — Daily-synced official U.S. CPSC off-road safety recall lookup by VIN/PIN, make, model, or year, plus official OEM VIN portals (`https://www.traxer.ai/recalls`).
5. **`check_utv_street_legal_state`** — 50-state + DC UTV street-legal tiers (1–5), required equipment checklists, reciprocity, `.gov` statute links, and mandatory local-law disclaimer (`https://www.traxer.ai/tools/utv-street-legal-map`).
6. **`decode_powersports_fault_code`** — 41 curated high-frequency Polaris, Can-Am, Honda, Yamaha, and Kawasaki OEM fault codes with `stop` / `limp` / `check` severity and first checks (`https://www.traxer.ai/tools/fault-code-decoder`).

---

## Option 2: Full Developer Hosted Remote MCP (`ai.traxer/powersports-mcp`, 8 Tools)

For full machine-identity resolution (`14,731+` configs), SHA-256-verified OEM specs, maintenance schedules, consumable/belt fitment, citation-only OEM Owner's Manual retrieval, and multi-step diagnostic reasoning, connect to **`https://www.traxer.ai/api/v1/mcp`** (1:1 parity with the OpenAPI `3.1.0` REST API at `https://www.traxer.ai/openapi/traxer-powersports-v1.json`):

1. **`resolve_powersports_machine`** (`POST /api/v1/identity/resolve`, scope `identity:read`) — Canonical machine identity by `configurationId`, 17-char `vin`/`pin`, `hin`, `oemModelCode`, or `year`/`make`/`model`/`trim`.
2. **`get_verified_machine_specs`** (`GET /api/v1/machines/specs`, scope `specs:read`) — SHA-256-verified first-party OEM fluid capacities, tire pressures, spark-plug gaps, and fastener torques.
3. **`get_oem_maintenance_schedule`** (`GET /api/v1/machines/maintenance-schedule`, scope `maintenance:read`) — Deterministic OEM hour/mile/month intervals (`dueNow`, `upcoming`, `fullSchedule`) with `normal` vs. `severe` duty-cycle rules.
4. **`verify_consumable_and_belt_fitment`** (`POST /api/v1/fitment/consumables`, scope `fitment:read`) — First-party OEM fluid, spark plug, battery, and belt fitment with HD/non-HD trim guards.
5. **`check_machine_recalls`** (`GET /api/v1/machines/recalls`, scope `recalls:read`) — Official U.S. Government CPSC off-road safety recall campaigns linked to verified configurations.
6. **`retrieve_oem_manual_passages`** (`POST /api/v1/manuals/retrieve`, scope `manuals:read`) — IP-safe, citation-only OEM Owner's Manual lookup (page/section citations, extracted numeric parameters, SHA-256 hashes, official OEM links; zero verbatim prose redistribution).
7. **`triage_powersports_symptom`** (`POST /api/v1/diagnostics/triage`, scope `diagnostics:read`) — Safety-gated Shop-Foreman diagnostic triage with OEM-grounded ordered plans.
8. **`diagnose_vehicle_issue`** (`POST /api/v1/diagnostics/reason`, scope `diagnostics:read`) — Zero-LLM multi-step OEM diagnostic reasoning with 3-tier epistemic gating.

### Free Developer Sandbox Tier (`$0 / mo`, All 8 Tools)

Issue an instant `trx_test_*` sandbox key at **https://www.traxer.ai/developers** — **$0/mo**, **1,000 calls/mo**, **15 req/min**, **all 8 tools + `provenance:urls` unlocked**.

> **API Key Security:** Never paste your Traxer API key (`trx_live_*` or `trx_test_*`) into third-party web playgrounds, directory testers, or hosted proxy sites. Always connect directly to `https://www.traxer.ai/api/v1/mcp` from your own MCP client or local `npx @traxer/powersports-mcp` process. If you ever paste a key into a third-party site, revoke and rotate it immediately at https://www.traxer.ai/developers.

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

---

## Option 3: Local Stdio MCP Wrapper (`@traxer/powersports-mcp`)

For stdio-only MCP clients, run `@traxer/powersports-mcp` via `npx`:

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

---

## Live Public Tools & Machine-Readable Discovery

- **Traxer Platform & Free Garage:** https://www.traxer.ai
- **Traxer BuyCheck (All 5 Categories):** https://www.traxer.ai/buycheck
- **Free OEM Fluid Capacity Finder:** https://www.traxer.ai/tools/fluid-capacity-finder
- **U.S. CPSC Off-Road Recall Checker:** https://www.traxer.ai/recalls
- **50-State + DC UTV Street-Legal Map:** https://www.traxer.ai/tools/utv-street-legal-map
- **OEM Fault Code Decoder:** https://www.traxer.ai/tools/fault-code-decoder
- **Developer Console & Free Keys:** https://www.traxer.ai/developers
- **Zero-Auth Public MCP (`streamable-http`):** https://www.traxer.ai/api/public/mcp
- **Authenticated Developer MCP (`streamable-http`):** https://www.traxer.ai/api/v1/mcp
- **OpenAPI `3.1.0` Spec:** https://www.traxer.ai/openapi/traxer-powersports-v1.json
- **LLM Reference:** https://www.traxer.ai/llms.txt & https://www.traxer.ai/llms-full.txt
- **Support:** https://www.traxer.ai/support · help@traxer.ai

## License, Legal & Non-Affiliation

This thin stdio wrapper package is MIT-licensed; all Traxer API & MCP data outputs are governed by https://www.traxer.ai/openapi/TERMS.md. Independent nominative reference service. Not affiliated with, sponsored by, or endorsed by any OEM.
