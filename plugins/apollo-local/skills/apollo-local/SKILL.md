---
name: apollo-local
description: Use the local Apollo MCP server for Apollo people/company search and enrichment when the hosted Apollo plugin is unavailable.
---

# Apollo Local

Use this skill when the user asks for Apollo prospecting, company search, contact search, or people/company enrichment through the local MCP server.

## Routing

- Use `apollo_people_search` for net-new prospects in Apollo.
- Use `apollo_contacts_search` for contacts already added to the Apollo workspace.
- Use `apollo_people_enrich` or `apollo_people_bulk_enrich` only when the user needs revealed or enriched person data.
- Use `apollo_companies_search` for target-account discovery.
- Use `apollo_organization_enrich` or `apollo_organizations_bulk_enrich` for richer company data by domain.
- Use `apollo_users_profile` when credit/profile data is needed.

## Operating Notes

Credit-consuming tools call Apollo directly when invoked.

Do not store or ask the user to paste the Apollo API key into chat. The local server reads `APOLLO_API_KEY` from the runtime environment.
