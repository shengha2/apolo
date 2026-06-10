# Apollo Local

Local MCP server for Apollo search and enrichment. It is intended to replace the hosted Apollo plugin for common prospecting and contact/company enrichment workflows.

## Setup

Set your Apollo API key in the environment that launches Codex or your MCP client:

```bash
export APOLLO_API_KEY="your_apollo_api_key"
```

The key is not stored in this plugin by default. If you prefer a local file, copy `.env.example` to `.env` and put the key there. `.env` is ignored by git.

```bash
cp .env.example .env
```

## MCP Server

The server is configured in `.mcp.json`:

```json
{
  "mcpServers": {
    "apollo-local": {
      "command": "node",
      "args": ["./scripts/apollo_mcp_server.mjs"]
    }
  }
}
```

The server implements MCP over stdio without external npm dependencies.

## Quick Local Test

From the plugin folder:

```bash
node --check scripts/apollo_mcp_server.mjs
```

To do a live API test without consuming credits, call the `apollo_people_search` MCP tool with a small `per_page` value. People search is the safest first test because Apollo documents it as not consuming credits and not returning email addresses or phone numbers.

## Available Tools

- `apollo_people_search`
- `apollo_people_enrich`
- `apollo_people_bulk_enrich`
- `apollo_companies_search`
- `apollo_organization_enrich`
- `apollo_organizations_bulk_enrich`
- `apollo_contacts_search`
- `apollo_users_profile`

## Operational Notes

These tools may consume Apollo credits:

- `apollo_people_enrich`
- `apollo_people_bulk_enrich`
- `apollo_companies_search`
- `apollo_organization_enrich`
- `apollo_organizations_bulk_enrich`

The local server calls Apollo directly when these tools are invoked. There is no built-in approval gate.

## Notes

- People search uses Apollo's documented `POST /mixed_people/api_search` endpoint and does not consume credits.
- Organization search uses `POST /mixed_companies/search` and may consume credits when results are returned.
- This trimmed plugin intentionally does not expose account/contact write APIs, sequence APIs, analytics APIs, or raw arbitrary requests.
