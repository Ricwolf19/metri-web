# Search USDA instead of FatSecret

Online search was first built on FatSecret (2026-12-10) and moved to USDA FoodData Central on
2026-12-21. FatSecret issues tokens only to allow-listed IP addresses, on every tier, and Vercel's
functions have no fixed address without paid static IPs. Its terms also cap caching at 24 hours.
USDA needs only a free key, and its data is public domain, so answers can be cached for weeks and
served to everyone without a session.

## Considered options

- **FatSecret with Vercel's static IPs**: about $100 a month at mid-2026 prices, for a free feature.
- **FatSecret through a fixed-IP proxy**: another service to run and pay for.

## Consequences

- The key's hourly allowance is shared by every visitor, so the caches and the per-address limit are
  what keep search up.
- Online search holds USDA's foods only. Products sold in Mexico come from the packaged foods.
