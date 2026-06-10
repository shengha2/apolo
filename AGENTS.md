# Agent Instructions

## Apollo Local

Use the local Apollo MCP plugin for Apollo-style prospecting, company search, people search, contact search, and people/company enrichment.

Prefer `apollo-local` whenever the user asks to:

- find companies, accounts, prospects, CEOs, founders, or contacts in Apollo
- enrich people or companies
- get verified emails or Apollo contact details
- search companies by ICP, funding, industry, headcount, geography, or keywords

The local Apollo MCP server lives at:

- `plugins/apollo-local/scripts/apollo_mcp_server.mjs`
- `plugins/apollo-local/.mcp.json`

Supported local tools:

- `apollo_people_search`
- `apollo_people_enrich`
- `apollo_people_bulk_enrich`
- `apollo_companies_search`
- `apollo_organization_enrich`
- `apollo_organizations_bulk_enrich`
- `apollo_contacts_search`
- `apollo_users_profile`

Do not use removed Apollo write/outreach actions. This local plugin intentionally does not expose account/contact mutation, sequence enrollment, sequence activation, analytics, or arbitrary raw requests.

Do not ask the user to paste the Apollo API key into chat. The key should be read from `APOLLO_API_KEY` or `plugins/apollo-local/.env`, which is ignored by git.
