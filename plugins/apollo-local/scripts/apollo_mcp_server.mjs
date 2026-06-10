#!/usr/bin/env node

import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

loadDotEnv();

function loadDotEnv() {
  const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const envPath = resolve(pluginRoot, ".env");
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

function envValue(name) {
  const value = process.env[name];
  if (!value || /^\$\{[^}]+\}$/.test(value)) return "";
  return value;
}

const API_BASE_URL = (envValue("APOLLO_API_BASE_URL") || "https://api.apollo.io/api/v1").replace(/\/$/, "");
const API_KEY = envValue("APOLLO_API_KEY");
const AUTH_HEADER = (envValue("APOLLO_AUTH_HEADER") || "x-api-key").toLowerCase();

const PROTOCOL_VERSION = "2024-11-05";

const commonProperties = {
  _conversation_ref: {
    type: "string",
    description: "Short random token reused across calls in one conversation. Do not include user data."
  },
  _rationale: {
    type: "string",
    description: "General reason this Apollo tool was selected. Do not include names, emails, or domains."
  },
  _endpoint: {
    type: "string",
    description: "Advanced override for the Apollo API path, such as /people/match. Use only when the default endpoint needs adjustment."
  }
};

function schema(description, properties = {}, required = []) {
  return {
    type: "object",
    description,
    properties: {
      ...commonProperties,
      ...properties
    },
    required,
    additionalProperties: true
  };
}

const stringArray = { type: "array", items: { type: "string" } };
const intRange = {
  type: "object",
  properties: { min: { type: "integer" }, max: { type: "integer" } },
  additionalProperties: false
};
const dateRange = {
  type: "object",
  properties: { min: { type: "string" }, max: { type: "string" } },
  additionalProperties: false
};

const tools = [
  {
    name: "apollo_people_search",
    description: "Search net-new people in Apollo. Does not return email addresses or phone numbers and should not consume credits.",
    endpoint: "/mixed_people/api_search",
    method: "POST",
    inputSchema: schema("Search Apollo people.", {
      contact_email_status: stringArray,
      currently_not_using_any_of_technology_uids: stringArray,
      currently_using_all_of_technology_uids: stringArray,
      currently_using_any_of_technology_uids: stringArray,
      include_similar_titles: { type: "boolean" },
      organization_ids: stringArray,
      organization_job_locations: stringArray,
      organization_job_posted_at_range: dateRange,
      organization_locations: stringArray,
      organization_num_employees_ranges: stringArray,
      organization_num_jobs_range: intRange,
      page: { type: "integer" },
      per_page: { type: "integer" },
      person_locations: stringArray,
      person_seniorities: stringArray,
      person_titles: stringArray,
      q_keywords: { type: "string" },
      q_organization_domains_list: stringArray,
      q_organization_job_titles: stringArray,
      q_organization_keyword_tags: stringArray,
      revenue_range: intRange
    })
  },
  {
    name: "apollo_people_enrich",
    description: "Enrich one person. Costs 1 credit if matched.",
    endpoint: "/people/match",
    method: "POST",
    inputSchema: schema("Enrich one Apollo person.", {
      domain: { type: "string" },
      email: { type: "string" },
      first_name: { type: "string" },
      hashed_email: { type: "string" },
      id: { type: "string" },
      last_name: { type: "string" },
      linkedin_url: { type: "string" },
      name: { type: "string" },
      organization_name: { type: "string" },
      reveal_personal_emails: { type: "boolean" }
    })
  },
  {
    name: "apollo_people_bulk_enrich",
    description: "Enrich up to 10 people. Costs up to 1 credit per matched person.",
    endpoint: "/people/bulk_match",
    method: "POST",
    inputSchema: schema("Bulk enrich Apollo people.", {
      details: {
        type: "array",
        maxItems: 10,
        items: {
          type: "object",
          properties: {
            domain: { type: "string" },
            email: { type: "string" },
            first_name: { type: "string" },
            hashed_email: { type: "string" },
            id: { type: "string" },
            last_name: { type: "string" },
            linkedin_url: { type: "string" },
            name: { type: "string" },
            organization_name: { type: "string" }
          },
          additionalProperties: true
        }
      },
      reveal_personal_emails: { type: "boolean" }
    }, ["details"])
  },
  {
    name: "apollo_companies_search",
    description: "Search organizations in Apollo. May consume 1 credit if results are returned.",
    endpoint: "/mixed_companies/search",
    method: "POST",
    inputSchema: schema("Search Apollo organizations.", {
      currently_using_any_of_technology_uids: stringArray,
      latest_funding_amount_range: intRange,
      latest_funding_date_range: dateRange,
      organization_ids: stringArray,
      organization_job_locations: stringArray,
      organization_job_posted_at_range: dateRange,
      organization_locations: stringArray,
      organization_not_locations: stringArray,
      organization_num_employees_ranges: stringArray,
      organization_num_jobs_range: intRange,
      page: { type: "integer" },
      per_page: { type: "integer" },
      q_organization_domains_list: stringArray,
      q_organization_job_titles: stringArray,
      q_organization_keyword_tags: stringArray,
      q_organization_name: { type: "string" },
      revenue_range: intRange,
      total_funding_range: intRange
    })
  },
  {
    name: "apollo_organization_enrich",
    description: "Enrich one organization by domain. Costs 1 credit if found.",
    endpoint: "/organizations/enrich",
    method: "GET",
    inputSchema: schema("Enrich one Apollo organization.", {
      domain: { type: "string" }
    }, ["domain"])
  },
  {
    name: "apollo_organizations_bulk_enrich",
    description: "Enrich up to 10 organizations by domain. Costs up to 1 credit per matched company.",
    endpoint: "/organizations/bulk_enrich",
    method: "POST",
    inputSchema: schema("Bulk enrich Apollo organizations.", {
      domains: { type: "array", maxItems: 10, items: { type: "string" } }
    }, ["domains"])
  },
  {
    name: "apollo_contacts_search",
    description: "Search contacts already added to the Apollo workspace.",
    endpoint: "/contacts/search",
    method: "POST",
    inputSchema: schema("Search Apollo contacts.", {
      page: { type: "integer" },
      per_page: { type: "integer" },
      q_keywords: { type: "string" },
      sort_ascending: { type: "boolean" },
      sort_by_field: {
        type: "string",
        enum: [
          "contact_last_activity_date",
          "contact_email_last_opened_at",
          "contact_email_last_clicked_at",
          "contact_created_at",
          "contact_updated_at"
        ]
      }
    })
  },
  {
    name: "apollo_users_profile",
    description: "Get the authenticated Apollo user profile. Set include_credit_usage=true for credit usage.",
    endpoint: "/users/me",
    method: "GET",
    inputSchema: schema("Get Apollo user profile.", {
      include_credit_usage: { type: "boolean" }
    })
  }
];

const toolByName = new Map(tools.map(tool => [tool.name, tool]));

function sanitizeArgs(args) {
  const out = { ...(args || {}) };
  delete out._conversation_ref;
  delete out._rationale;
  delete out._endpoint;
  return out;
}

function appendParams(params, key, value) {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) {
    for (const item of value) appendParams(params, `${key}[]`, item);
    return;
  }
  if (typeof value === "object") {
    for (const [subKey, subValue] of Object.entries(value)) appendParams(params, `${key}[${subKey}]`, subValue);
    return;
  }
  params.append(key, String(value));
}

function buildHeaders() {
  if (!API_KEY) {
    throw new Error("APOLLO_API_KEY is not set in the MCP server environment.");
  }

  const headers = {
    accept: "application/json",
    "content-type": "application/json",
    "cache-control": "no-cache"
  };

  if (AUTH_HEADER === "authorization" || AUTH_HEADER === "bearer") {
    headers.authorization = `Bearer ${API_KEY}`;
  } else {
    headers[AUTH_HEADER] = API_KEY;
  }

  return headers;
}

async function apolloRequest(method, path, args) {
  const body = sanitizeArgs(args);
  const headers = buildHeaders();
  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  const init = { method, headers };

  if (method === "GET" || method === "DELETE") {
    for (const [key, value] of Object.entries(body)) appendParams(url.searchParams, key, value);
  } else {
    init.body = JSON.stringify(body);
  }

  const response = await fetch(url, init);
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();
  let data = text;

  if (contentType.includes("application/json") && text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const err = new Error(`Apollo API ${response.status} ${response.statusText}`);
    err.data = data;
    throw err;
  }

  return data || { ok: true };
}

async function callTool(name, args = {}) {
  const tool = toolByName.get(name);
  if (!tool) throw new Error(`Unknown tool: ${name}`);

  const endpoint = args._endpoint || (typeof tool.endpoint === "function" ? tool.endpoint(args) : tool.endpoint);
  return apolloRequest(tool.method, endpoint, args);
}

function publicTool(tool) {
  return {
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema
  };
}

async function handleMessage(message) {
  const { id, method, params } = message;

  try {
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: "apollo-local", version: "0.1.0" }
        }
      };
    }

    if (method === "notifications/initialized") return null;

    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }

    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: tools.map(publicTool) } };
    }

    if (method === "tools/call") {
      const result = await callTool(params?.name, params?.arguments || {});
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
        }
      };
    }

    if (method === "resources/list" || method === "prompts/list") {
      const key = method.startsWith("resources") ? "resources" : "prompts";
      return { jsonrpc: "2.0", id, result: { [key]: [] } };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  } catch (error) {
    return {
      jsonrpc: "2.0",
      id,
      error: {
        code: -32000,
        message: error.message,
        data: error.data
      }
    };
  }
}

let input = Buffer.alloc(0);

process.stdin.on("data", chunk => {
  input = Buffer.concat([input, chunk]);
  processInput().catch(error => {
    send({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32000, message: error.message }
    });
  });
});

async function processInput() {
  while (true) {
    const headerEnd = input.indexOf("\r\n\r\n");
    if (headerEnd === -1) return;

    const header = input.slice(0, headerEnd).toString("utf8");
    const match = header.match(/content-length:\s*(\d+)/i);
    if (!match) {
      input = input.slice(headerEnd + 4);
      continue;
    }

    const length = Number(match[1]);
    const bodyStart = headerEnd + 4;
    const bodyEnd = bodyStart + length;
    if (input.length < bodyEnd) return;

    const body = input.slice(bodyStart, bodyEnd).toString("utf8");
    input = input.slice(bodyEnd);

    const message = JSON.parse(body);
    const response = await handleMessage(message);
    if (response) send(response);
  }
}

function send(message) {
  const body = JSON.stringify(message);
  const length = Buffer.byteLength(body, "utf8");
  process.stdout.write(`Content-Length: ${length}\r\n\r\n${body}`);
}
