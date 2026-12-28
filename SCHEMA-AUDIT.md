# Mission Mischief — Schema Audit
*Last updated after schema cleanup pass — Dec 2026*

---

## Target Schema

All location repos converge on this shape. Fields not applicable default to `null`.

### OSM repos (libraries, museums, goodwill, shelters, nurseries)
```json
{
  "id": "...",
  "name": "...",
  "type": "...",
  "subtype": "...",
  "address": null,
  "city": null,
  "state": null,
  "zip": null,
  "lat": 0.0,
  "lng": 0.0,
  "phone": null,
  "website": null,
  "hasEvents": false,
  "osmId": "node/123456",
  "lastUpdated": "YYYY-MM-DD"
}
```

### Athena/Overture repos (coffee, food, retail, health, pet, entertainment, salvation-army, barnes-and-noble, tractor-supply, cracker-barrel)
```json
{
  "id": "...",
  "name": "...",
  "brand": "...",
  "type": "...",
  "subtype": "...",
  "address": null,
  "city": null,
  "state": null,
  "zip": null,
  "lat": 0.0,
  "lng": 0.0,
  "phone": null,
  "website": null,
  "hasEvents": false,
  "overtureId": "...",
  "lastUpdated": "YYYY-MM-DD"
}
```

### Shelters (unique fields)
Same as OSM shape plus: `irsVerified`, `ein`, `sourceIds` — shelters-only because it cross-references IRS EO BMF nonprofit database.

> Future fields for all repos (not yet built): `verified`, `active`, `flagged`, `flagCount`, `ratingAvg`, `ratingCount` — for moderation and user ratings system.

---

## Current Schema Status

| Repo | Type | Source | subtype | hasEvents | phone | osmId/overtureId | Notes |
|---|---|---|---|---|---|---|---|
| `libraries` | `library` | OSM | ❌ | ✅ | ✅ | `osmId` ✅ | No subtype — acceptable |
| `museums` | `museum` | OSM | ✅ `museum/gallery` | ✅ | ✅ | `osmId` ✅ | ✅ Clean |
| `shelters` | `shelter` | Multi | ✅ `animal_shelter` | ✅ | ✅ | — | Has `irsVerified`, `ein`, `sourceIds` |
| `goodwill` | `goodwill` | OSM static | ✅ `thrift_store` | ✅ | ✅ | — | Static dataset |
| `nurseries` | `nursery` | OSM | ✅ `nursery` | ✅ | ✅ | `osmId` ✅ | ✅ Clean |
| `salvation-army` | `salvation_army` | Overture+scrape | ✅ `thrift_store` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `coffee` | `coffee` | Athena | ✅ slugified brand | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `food` | `food` | Athena | ✅ `fast_food/diner/grocery` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `retail` | `retail` | Athena | ✅ `hardware/shoe/etc` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `health` | `health` | Athena | ✅ `pharmacy/gym/blood_bank` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `pet` | `pet` | Athena | ✅ `pet_store` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `entertainment` | `entertainment` | Athena | ✅ `theater/bowling/etc` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `care` | `care` | OSM | ✅ `nursing_home/assisted_living/etc` | ✅ | ✅ | `osmId` ✅ | ✅ Clean |
| `ymca` | `ymca` | scrape | ✅ `ymca` | ✅ | ✅ | — | Static, has `nid`/`slug`/`hours` |
| `barnes-and-noble` | `barnes_noble` | Athena | ✅ `bookstore` | ✅ | ✅ | `overtureId` ✅ | ✅ Clean |
| `tractor-supply` | `tractor_supply` | static | ✅ `farm_supply` | ✅ | ✅ | `overtureId` null | ✅ Clean |
| `cracker-barrel` | `cracker_barrel` | static | ✅ `diner` | ✅ | ✅ | `osmId` ✅ | ✅ Clean |

---

## Remaining Issues

None — all repos complete. ✅

---

## Field Reference

| Field | Description |
|---|---|
| `id` | Unique record identifier |
| `name` | Location name |
| `brand` | Brand/chain name (Athena repos only) |
| `type` | Repo-level type (`library`, `food`, `shelter`, etc.) |
| `subtype` | Granular category (`fast_food`, `pharmacy`, `theater`, etc.) |
| `address` | Street address or `null` |
| `city` | City or `null` |
| `state` | 2-letter state or `null` |
| `zip` | ZIP code or `null` |
| `lat` | Latitude |
| `lng` | Longitude |
| `phone` | Phone number or `null` |
| `website` | Website URL or `null` |
| `hasEvents` | Always `false` until events system is built |
| `osmId` | OSM node/way ID — OSM repos only |
| `overtureId` | Overture Maps feature ID — Athena repos only |
| `irsVerified` | `true` if confirmed 501(c)(3) — shelters only |
| `ein` | IRS EIN — shelters only |
| `sourceIds` | Array of source IDs — shelters only |
| `lastUpdated` | ISO date of last data update |
