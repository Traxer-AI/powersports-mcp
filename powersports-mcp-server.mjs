#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const SERVER_VERSION = "0.5.0";

const SUPPORTED_MCP_PROTOCOL_VERSIONS = [
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];

export const CONSUMABLE_ASSEMBLIES = [
  "drive_belt",
  "engine_oil",
  "oil_filter",
  "oil_change_kit",
  "air_filter",
  "spark_plug",
  "coolant",
  "transmission_fluid",
  "front_gearcase_fluid",
  "rear_gearcase_fluid",
  "brake_fluid",
  "brake_pad_front",
  "brake_pad_rear",
  "battery",
];

export const STANDALONE_MCP_TOOLS = [
  {
    "name": "resolve_powersports_machine",
    "description": "Resolve a powersports machine by configurationId, 17-char VIN/PIN, HIN, OEM model code, or year/make/model/trim. Never silently collapses sibling trims.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "vin": {
          "type": "string",
          "minLength": 11,
          "maxLength": 17,
          "description": "17-char off-road VIN."
        },
        "pin": {
          "type": "string",
          "minLength": 11,
          "maxLength": 17,
          "description": "17-char off-road PIN."
        },
        "hin": {
          "type": "string",
          "minLength": 12,
          "maxLength": 16,
          "description": "12–16-char PWC HIN."
        },
        "oemModelCode": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "OEM model code."
        },
        "year": {
          "type": "integer",
          "minimum": 1980,
          "maximum": 2030,
          "description": "4-digit model year."
        },
        "make": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "OEM make (e.g. Polaris, Can-Am, Honda)."
        },
        "model": {
          "type": "string",
          "minLength": 2,
          "maxLength": 80,
          "description": "Model family or name."
        },
        "trim": {
          "type": "string",
          "minLength": 1,
          "maxLength": 80,
          "description": "Optional trim/edition."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "get_verified_machine_specs",
    "description": "Get SHA-256-verified OEM specs (fluids, tire pressures, plug gaps, torques) for a configurationId, or fail closed.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "configurationId"
      ],
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "get_oem_maintenance_schedule",
    "description": "Get OEM hour/mile/month maintenance intervals (dueNow, upcoming, fullSchedule) with normal/severe duty rules, or fail closed.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "configurationId"
      ],
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "currentHours": {
          "type": "number",
          "minimum": 0,
          "maximum": 100000,
          "description": "Current engine hours."
        },
        "currentMiles": {
          "type": "number",
          "minimum": 0,
          "maximum": 500000,
          "description": "Current odometer miles."
        },
        "dutyCycle": {
          "type": "string",
          "enum": [
            "normal",
            "severe"
          ],
          "description": "'normal' or 'severe' duty."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "verify_consumable_and_belt_fitment",
    "description": "Verify first-party OEM consumable/belt fitment from verified manuals; fails closed if unverified.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "configurationId",
        "assembly"
      ],
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "assembly": {
          "type": "string",
          "enum": [
            "drive_belt",
            "engine_oil",
            "oil_filter",
            "oil_change_kit",
            "air_filter",
            "spark_plug",
            "coolant",
            "transmission_fluid",
            "front_gearcase_fluid",
            "rear_gearcase_fluid",
            "brake_fluid",
            "brake_pad_front",
            "brake_pad_rear",
            "battery"
          ],
          "description": "Target assembly (e.g. engine_oil, spark_plug, drive_belt)."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "check_machine_recalls",
    "description": "Query U.S. CPSC off-road safety recalls linked to a verified configurationId.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "configurationId"
      ],
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "retrieve_oem_manual_passages",
    "description": "Retrieve page-cited OEM Owner's Manual passages (citation_only) with strict trim isolation, or fail closed.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "year": {
          "type": "integer",
          "minimum": 1985,
          "maximum": 2030,
          "description": "Model year (if no configurationId)."
        },
        "make": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "OEM make."
        },
        "model": {
          "type": "string",
          "minLength": 2,
          "maxLength": 80,
          "description": "Model family or name."
        },
        "trim": {
          "type": "string",
          "minLength": 1,
          "maxLength": 80,
          "description": "Optional trim/layout."
        },
        "query": {
          "type": "string",
          "minLength": 2,
          "maxLength": 300,
          "description": "Manual topic or spec query."
        },
        "section": {
          "type": "string",
          "minLength": 2,
          "maxLength": 120,
          "description": "Optional section filter."
        },
        "requestedDocType": {
          "type": "string",
          "enum": [
            "owners_manual",
            "service_manual",
            "parts_diagram"
          ],
          "description": "Doc type ('owners_manual' supported)."
        },
        "maxPassages": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Max passages (1-5)."
        },
        "citationOnly": {
          "type": "boolean",
          "description": "Enforced true on public keys."
        },
        "commercialSafeMode": {
          "type": "boolean",
          "description": "Enforced true on public keys."
        },
        "responseMode": {
          "type": "string",
          "enum": [
            "citation_only"
          ],
          "description": "Citation-only mode."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "triage_powersports_symptom",
    "description": "Safety-gated powersports diagnostic triage with life-safety stops, probable causes, DTC routing, and ordered checks.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "symptom"
      ],
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "year": {
          "type": "integer",
          "minimum": 1985,
          "maximum": 2030,
          "description": "Model year (if no configurationId)."
        },
        "make": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "OEM make."
        },
        "model": {
          "type": "string",
          "minLength": 2,
          "maxLength": 80,
          "description": "Model family or name."
        },
        "trim": {
          "type": "string",
          "minLength": 1,
          "maxLength": 80,
          "description": "Optional trim."
        },
        "symptom": {
          "type": "string",
          "minLength": 3,
          "maxLength": 500,
          "description": "Observed symptom."
        },
        "operatingConditions": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 2,
            "maxLength": 64
          },
          "maxItems": 8,
          "description": "Conditions (e.g. cold_start, mud, towing)."
        },
        "dtcCode": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "Optional OEM fault code."
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  },
  {
    "name": "diagnose_vehicle_issue",
    "description": "Zero-LLM ATV/UTV diagnostic reasoning: Symptom/DTC -> Ordered OEM Tests -> Finding Branching -> Verified Repair. Fails closed on EV/PWC/diesel/2-stroke/moto.",
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "symptom"
      ],
      "properties": {
        "configurationId": {
          "type": "string",
          "minLength": 4,
          "maxLength": 128,
          "description": "Canonical configurationId."
        },
        "year": {
          "type": "integer",
          "minimum": 1985,
          "maximum": 2030,
          "description": "Model year (if no configurationId)."
        },
        "make": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "OEM make."
        },
        "model": {
          "type": "string",
          "minLength": 2,
          "maxLength": 80,
          "description": "Model family or name."
        },
        "trim": {
          "type": "string",
          "minLength": 1,
          "maxLength": 80,
          "description": "Optional trim."
        },
        "vehicleType": {
          "type": "string",
          "enum": [
            "atv",
            "utv",
            "watercraft",
            "snowmobile",
            "dirt_bike",
            "street_motorcycle",
            "motorcycle"
          ],
          "description": "Vehicle type for safety gating."
        },
        "powertrain": {
          "type": "string",
          "enum": [
            "ice_4stroke",
            "ice_2stroke",
            "diesel",
            "electric_ev",
            "hybrid",
            "pwc_marine"
          ],
          "description": "Powertrain for safety gating."
        },
        "symptom": {
          "type": "string",
          "minLength": 3,
          "maxLength": 500,
          "description": "Observed symptom."
        },
        "dtcCode": {
          "type": "string",
          "minLength": 2,
          "maxLength": 64,
          "description": "Optional OEM fault code."
        },
        "operatingConditions": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 2,
            "maxLength": 64
          },
          "maxItems": 8,
          "description": "Conditions (e.g. cold_start, mud, towing)."
        },
        "findings": {
          "type": "array",
          "maxItems": 20,
          "description": "Completed test findings for branching.",
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "testId",
              "status"
            ],
            "properties": {
              "testId": {
                "type": "string",
                "minLength": 3,
                "maxLength": 128,
                "description": "Prior ordered testId."
              },
              "status": {
                "type": "string",
                "enum": [
                  "pass",
                  "fail",
                  "fail_high",
                  "fail_low",
                  "inconclusive",
                  "skipped",
                  "not_applicable"
                ],
                "description": "Test outcome."
              },
              "measuredValue": {
                "type": "number",
                "description": "Measured numeric value."
              },
              "unit": {
                "type": "string",
                "minLength": 1,
                "maxLength": 24,
                "description": "Unit (V, ohm, psi, mm, mA)."
              },
              "notes": {
                "type": "string",
                "maxLength": 300,
                "description": "Technician notes."
              }
            }
          }
        },
        "outcomeFeedback": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "hypothesisId",
            "repairId",
            "outcomeStatus",
            "verificationSource",
            "actorRole"
          ],
          "description": "Optional verified repair closure feedback.",
          "properties": {
            "sessionId": {
              "type": "string",
              "minLength": 4,
              "maxLength": 128,
              "description": "Session ID."
            },
            "hypothesisId": {
              "type": "string",
              "minLength": 3,
              "maxLength": 128,
              "description": "Hypothesis ID."
            },
            "repairId": {
              "type": "string",
              "minLength": 3,
              "maxLength": 128,
              "description": "Repair playbook ID."
            },
            "outcomeStatus": {
              "type": "string",
              "enum": [
                "verified_fixed",
                "partially_fixed",
                "not_fixed",
                "misdiagnosed",
                "abandoned"
              ],
              "description": "Repair outcome."
            },
            "verificationSource": {
              "type": "string",
              "enum": [
                "traxer_tech_verified",
                "shop_work_order",
                "api_partner_verified",
                "owner_self_reported"
              ],
              "description": "Verification authority."
            },
            "actorRole": {
              "type": "string",
              "enum": [
                "owner",
                "traxer_tech",
                "shop_tech",
                "api_partner",
                "admin"
              ],
              "description": "Authenticated actor role."
            },
            "partsReplaced": {
              "type": "array",
              "maxItems": 12,
              "items": {
                "type": "string",
                "minLength": 2,
                "maxLength": 64
              },
              "description": "OEM part numbers replaced."
            },
            "recurrenceFreeDays": {
              "type": "integer",
              "minimum": 0,
              "maximum": 3650,
              "description": "Recurrence-free days."
            },
            "notes": {
              "type": "string",
              "maxLength": 500,
              "description": "Closure notes."
            }
          }
        },
        "responseFormat": {
          "type": "string",
          "enum": [
            "concise",
            "detailed"
          ],
          "description": "'concise' (default) or 'detailed'."
        }
      }
    }
  }
];

// BEGIN_MONOREPO_LOCAL_CORE
let localCore = null;
try {
  const hereDir = path.dirname(fileURLToPath(import.meta.url));
  const candidateCorePath = path.resolve(
    hereDir,
    "../app/lib/apiV1/powersportsTruthCore.mjs"
  );
  if (fs.existsSync(candidateCorePath)) {
    localCore = await import(pathToFileURL(candidateCorePath).href);
  }
} catch {
  localCore = null;
}
// END_MONOREPO_LOCAL_CORE

export const MCP_TOOLS = localCore?.MCP_TOOLS || STANDALONE_MCP_TOOLS;

const STANDALONE_KEY_REQUIRED_MESSAGE =
  "TRAXER_API_KEY required for standalone cloud execution. Issue a free trx_test_* sandbox key (1,000 calls/mo, all 8 tools unlocked) or trx_live_* key at https://www.traxer.ai/developers, or connect directly to Hosted Remote MCP at https://www.traxer.ai/api/v1/mcp.";

export function loadCanonicalCatalogIndex(...args) {
  if (!localCore?.loadCanonicalCatalogIndex) {
    throw new Error(STANDALONE_KEY_REQUIRED_MESSAGE);
  }
  return localCore.loadCanonicalCatalogIndex(...args);
}

export function validateToolInput(...args) {
  if (!localCore?.validateToolInput) {
    throw new Error(STANDALONE_KEY_REQUIRED_MESSAGE);
  }
  return localCore.validateToolInput(...args);
}

export function executeMcpToolCall(...args) {
  if (!localCore?.executePowersportsTruthTool) {
    throw new Error(STANDALONE_KEY_REQUIRED_MESSAGE);
  }
  return localCore.executePowersportsTruthTool(...args);
}

const MAX_STDIO_LINE_BYTES = 65_536;
const REMOTE_MCP_TIMEOUT_MS = 8_000;

export async function forwardMcpRequestToCloud(
  req,
  {
    apiKey = process.env.TRAXER_API_KEY || "",
    baseUrl = process.env.TRAXER_API_BASE_URL || "https://www.traxer.ai",
    fetchImpl = globalThis.fetch,
  } = {}
) {
  const cleanKey = String(apiKey || "").trim();
  const cleanOrigin = String(baseUrl || "https://www.traxer.ai").trim().replace(/\/$/, "");
  let parsedOrigin;
  try {
    parsedOrigin = new URL(cleanOrigin);
  } catch {
    throw new Error("Invalid TRAXER_API_BASE_URL");
  }
  const isLoopback =
    parsedOrigin.hostname === "localhost" ||
    parsedOrigin.hostname === "127.0.0.1" ||
    parsedOrigin.hostname === "[::1]";
  if (parsedOrigin.protocol !== "https:" && !isLoopback) {
    throw new Error("TRAXER_API_BASE_URL must use https:// for non-loopback hosts");
  }
  const res = await fetchImpl(`${cleanOrigin}/api/v1/mcp`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cleanKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(req),
    signal: AbortSignal.timeout(REMOTE_MCP_TIMEOUT_MS),
  });
  if (res.status === 202) {
    return null;
  }
  const text = await res.text();
  if (!res.ok) {
    return {
      jsonrpc: "2.0",
      id: req?.id ?? null,
      error: {
        code: res.status === 401 || res.status === 403 ? -32001 : res.status === 503 ? -32002 : -32000,
        message: `Traxer Cloud MCP HTTP ${res.status}: ${text.slice(0, 200)}`,
      },
    };
  }
  return JSON.parse(text);
}

export function handleJsonRpcRequest(req, stores = {}) {
  if (req && typeof req === "object" && !("id" in req)) {
    return null;
  }
  const { id = null, method, params = {} } = req || {};
  try {
    if (method === "initialize") {
      const requestedProto =
        typeof params.protocolVersion === "string" ? params.protocolVersion.trim() : "";
      const negotiatedProtocolVersion = SUPPORTED_MCP_PROTOCOL_VERSIONS.includes(requestedProto)
        ? requestedProto
        : SUPPORTED_MCP_PROTOCOL_VERSIONS[0];
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: negotiatedProtocolVersion,
          serverInfo: { name: "ai.traxer/powersports-mcp", version: SERVER_VERSION },
          capabilities: { tools: {}, resources: {} },
          instructions:
            "Traxer Powersports Consequential Truth MCP (traxer.truth.v1). Always resolve exact configurationId first; surface abstained:true and safety.stopImmediately:true verbatim. Use diagnose_vehicle_issue for multi-step OEM test->finding->repair reasoning. Terms: https://www.traxer.ai/openapi/TERMS.md",
        },
      };
    }
    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }
    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
    }
    if (method === "tools/call") {
      if (!localCore?.executePowersportsTruthTool) {
        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32001,
            message: STANDALONE_KEY_REQUIRED_MESSAGE,
          },
        };
      }
      const envelope = localCore.executePowersportsTruthTool(
        params.name,
        params.arguments || {},
        stores
      );
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: false,
          structuredContent: envelope,
          content: [{ type: "text", text: JSON.stringify(envelope) }],
        },
      };
    }
    if (method === "resources/list") {
      return { jsonrpc: "2.0", id, result: { resources: [] } };
    }
    if (method === "resources/templates/list") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          resourceTemplates: [
            {
              uriTemplate: "traxer://catalog/config/{configurationId}",
              name: "Canonical Powersports Configuration",
              mimeType: "application/json",
            },
            {
              uriTemplate: "traxer://machines/{configurationId}/specs",
              name: "Verified First-Party Machine Specs",
              mimeType: "application/json",
            },
            {
              uriTemplate: "traxer://machines/{configurationId}/maintenance-schedule",
              name: "Verified OEM Maintenance Schedule",
              mimeType: "application/json",
            },
          ],
        },
      };
    }
    if (method === "resources/read") {
      const uri = String(params.uri || "");
      const cfgMatch = uri.match(/^traxer:\/\/catalog\/config\/([a-zA-Z0-9_-]{4,128})$/);
      const specMatch = uri.match(/^traxer:\/\/machines\/([a-zA-Z0-9_-]{4,128})\/specs$/);
      const maintMatch = uri.match(
        /^traxer:\/\/machines\/([a-zA-Z0-9_-]{4,128})\/maintenance-schedule$/
      );
      if (!cfgMatch && !specMatch && !maintMatch) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Unsupported or invalid resource URI" },
        };
      }
      if (!localCore?.executePowersportsTruthTool) {
        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32001,
            message: STANDALONE_KEY_REQUIRED_MESSAGE,
          },
        };
      }
      const env = cfgMatch
        ? localCore.executePowersportsTruthTool(
            "resolve_powersports_machine",
            { configurationId: cfgMatch[1] },
            stores
          )
        : specMatch
          ? localCore.executePowersportsTruthTool(
              "get_verified_machine_specs",
              { configurationId: specMatch[1] },
              stores
            )
          : localCore.executePowersportsTruthTool(
              "get_oem_maintenance_schedule",
              { configurationId: maintMatch[1] },
              stores
            );
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [{ uri, mimeType: "application/json", text: JSON.stringify(env) }],
        },
      };
    }
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${String(method || "").slice(0, 40)}` },
    };
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32602, message: String(err?.message || err) },
    };
  }
}

export function processStdioLine(rawLine, stores = {}) {
  if (Buffer.byteLength(String(rawLine || ""), "utf8") > MAX_STDIO_LINE_BYTES) {
    return JSON.stringify({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Request payload exceeds 64KB limit" },
    });
  }
  const trimmed = String(rawLine || "").trim();
  if (!trimmed) return null;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return JSON.stringify({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error: invalid JSON" },
    });
  }
  const resp = handleJsonRpcRequest(parsed, stores);
  return resp === null ? null : JSON.stringify(resp);
}

function isDirectCliExecution() {
  if (!process.argv[1]) return false;
  try {
    const invokedReal = fs.realpathSync(path.resolve(process.argv[1]));
    const moduleReal = fs.realpathSync(fileURLToPath(import.meta.url));
    return invokedReal === moduleReal;
  } catch {
    return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
  }
}

if (isDirectCliExecution()) {
  const remoteKey = String(process.env.TRAXER_API_KEY || "").trim();
  let lineBuffer = "";
  let droppingOversizedLine = false;
  let activeTasks = 0;
  let stdinEnded = false;
  const pendingLines = [];
  const MAX_CONCURRENCY = 4;

  const handleSingleLine = async (line) => {
    if (remoteKey) {
      const trimmed = String(line || "").trim();
      if (!trimmed) return;
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        process.stdout.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: "Parse error: invalid JSON" },
          })}\n`
        );
        return;
      }
      if (!parsed || typeof parsed !== "object" || !("id" in parsed)) return;
      if (parsed.method === "tools/call" || parsed.method === "resources/read") {
        try {
          const remoteResp = await forwardMcpRequestToCloud(parsed, { apiKey: remoteKey });
          if (remoteResp) process.stdout.write(`${JSON.stringify(remoteResp)}\n`);
          return;
        } catch (err) {
          process.stdout.write(
            `${JSON.stringify({
              jsonrpc: "2.0",
              id: parsed?.id ?? null,
              error: { code: -32000, message: String(err?.message || err) },
            })}\n`
          );
          return;
        }
      }
    }
    const out = processStdioLine(line);
    if (out) process.stdout.write(`${out}\n`);
  };

  const pumpQueue = () => {
    while (activeTasks < MAX_CONCURRENCY && pendingLines.length > 0) {
      const nextLine = pendingLines.shift();
      activeTasks += 1;
      Promise.resolve(handleSingleLine(nextLine))
        .catch(() => {})
        .finally(() => {
          activeTasks -= 1;
          pumpQueue();
        });
    }
  };

  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    let offset = 0;
    while (offset < chunk.length) {
      const nlIdx = chunk.indexOf("\n", offset);
      if (nlIdx === -1) {
        const tail = chunk.slice(offset);
        if (!droppingOversizedLine) {
          if (Buffer.byteLength(lineBuffer, "utf8") + Buffer.byteLength(tail, "utf8") > MAX_STDIO_LINE_BYTES) {
            droppingOversizedLine = true;
            lineBuffer = "";
          } else {
            lineBuffer += tail;
          }
        }
        break;
      }
      const segment = chunk.slice(offset, nlIdx);
      offset = nlIdx + 1;
      if (droppingOversizedLine) {
        droppingOversizedLine = false;
        lineBuffer = "";
        process.stdout.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32600, message: "Request payload exceeds 64KB limit" },
          })}\n`
        );
        continue;
      }
      const fullLine = lineBuffer + segment;
      lineBuffer = "";
      if (Buffer.byteLength(fullLine, "utf8") > MAX_STDIO_LINE_BYTES) {
        process.stdout.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32600, message: "Request payload exceeds 64KB limit" },
          })}\n`
        );
        continue;
      }
      pendingLines.push(fullLine);
      pumpQueue();
    }
  });

  process.stdin.on("end", () => {
    stdinEnded = true;
    if (droppingOversizedLine) {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32600, message: "Request payload exceeds 64KB limit" },
        })}\n`
      );
    } else if (lineBuffer.trim().length > 0 && stdinEnded) {
      pendingLines.push(lineBuffer);
      lineBuffer = "";
      pumpQueue();
    }
  });
}
