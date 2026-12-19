# Mission Mischief — Data Repo Registry
*Probe this before deleting a local folder. Update status as each repo goes live.*

---

## How to verify a repo before deleting local folder

1. GitHub Pages URL returns 200 with valid JSON ✅
2. Record count is reasonable (not 0, not suspiciously low) ✅
3. Schema has the fields the game needs (id, name, lat, lng, city, state) ✅
4. GitHub Action is set up and has run at least once ✅
5. Local folder deleted, repo lives on GitHub only ✅

---

## Civic & Community Data Repos

| Repo | GitHub Pages URL | Records | Schema | Action | Local Folder |
|---|---|---|---|---|---|
| `missionmischief-libraries` | `https://missionmischief-libraries.github.io/data/libraries.json` | 19,413 | `id, name, type, address, city, state, zip, lat, lng, website, hasEvents, osmId, lastUpdated` | ✅ | ✅ Done |
| `missionmischief-museums` | `https://missionmischief-museums.github.io/data/museums.json` | 19,670 | `id, name, type, subtype, address, city, state, zip, lat, lng, website, hasEvents, osmId, lastUpdated` | ✅ | ✅ Done |
| `missionmischief-shelters` | `https://missionmischief-shelters.github.io/data/shelters.json` | 23,739 | `id, name, type, address, city, state, zip, lat, lng, website, phone, hasEvents, irsVerified, ein, sourceIds, lastUpdated` | ✅ | ✅ Done |
| `missionmischief-goodwill` | `https://mission-mischief.github.io/goodwill/data/goodwill.json` | 2,534 | `id, name, type, address, city, state, zip, lat, lng, website, lastUpdated` | ✅ | ✅ Done |
| `missionmischief-events` | `https://missionmischief-events.github.io/data/events.json` | — | `id, locationId, locationName, locationCity, locationState, locationLat, locationLng, title, date, url, source` | 🔲 | 🔲 Not built yet |
| `city-events` | `https://mission-mischief.github.io/city-events/data/events.json` | 22,569 | `id, city, state, lat, lng, name, startDate, endDate, location, address, maps_url, event_url, source` | ✅ | ✅ Done |
| `missionmischief-care` | `https://mission-mischief.github.io/care/data/seniors.json` | 638 | `id, name, type, source, address, city, state, zip, lat, lng, phone, website, lastUpdated` | ✅ | ✅ Done |
| `missionmischief-laws` | `https://mission-mischief.github.io/legal/data/ordinances-cards.json` | — | `id, state, citation, url, category, cardTitle, cardText, hashtag, locationTypes, keyword` | 🔲 | 🔲 Not built yet |

---

## Brand Data Repos (Overture Maps / AWS Athena)

All require org-level GitHub secrets: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ATHENA_OUTPUT_BUCKET` ✅ Set

| Repo | GitHub Pages URL | Records | Action | Local Folder |
|---|---|---|---|---|
| `missionmischief-coffee` | `https://mission-mischief.github.io/coffee/data/coffee.json` | — | ✅ | ✅ Done |
| `missionmischief-food` | `https://mission-mischief.github.io/food/data/food.json` | 90,102 | ✅ | ✅ Done |
| `missionmischief-retail` | `https://mission-mischief.github.io/retail/data/retail.json` | 51,985 | ✅ | ✅ Done |
| `missionmischief-health` | `https://mission-mischief.github.io/health/data/health.json` | 17,368 | ✅ | ✅ Done |
| `missionmischief-pet` | `https://mission-mischief.github.io/pet/data/pet.json` | 3,084 | ✅ | ✅ Done |
| `missionmischief-entertainment` | `https://mission-mischief.github.io/entertainment/data/entertainment.json` | 3,116 | ✅ | ✅ Done |
| `missionmischief-brands` | `https://mission-mischief.github.io/brands/data/brands.json` | 17,262 | ✅ | ✅ Done |

---

## Content Repo

| Repo | GitHub Pages URL | Records | Schema | Local Folder |
|---|---|---|---|---|
| `mission-content` | `https://mission-mischief.github.io/mission-content/data/content.json` | 262 | `id, type, source, character, content, action, category, difficulty, home_ok, cost, unsafe_locations, notes` | `C:\Users\uthin\Desktop\mission-content\` |

Types: `home` (59), `quote` (80), `tiktok` (35), `tvquote` (88). Source CSVs in `data/`. Rebuild with `node scripts/merge.js`.

---

## Music Repo

| Repo | GitHub Pages URL | Records | Schema | Local Folder |
|---|---|---|---|---|
| `mission-music` | `https://mission-mischief.github.io/mission-music/data/music.json` | 30 | `id, title, artist, album, year, duration_sec, youtube_url, lrc_file` | `C:\Users\uthin\Desktop\mission-accepted\music\` |

LRC files: `https://mission-mischief.github.io/mission-music/lrc/{lrc_file}`

---

## Systems Repos (no GitHub Pages data endpoint)

| Repo | Purpose | Status |
|---|---|---|
| `missionmischief-institutions` | Institution self-verification + dashboard | 🔲 Not built yet |
| `missionmischief-bot` | @missionmischief auto-response bot | 🔲 Not built yet |
| `mission-mischief` | The game itself | ✅ Live at missionmischief.online |

---

## How the game consumes all of this

```js
const DATA_SOURCES = {
  libraries:     'https://missionmischief-libraries.github.io/data/libraries.json',
  museums:       'https://missionmischief-museums.github.io/data/museums.json',
  shelters:      'https://missionmischief-shelters.github.io/data/shelters.json',
  goodwill:      'https://mission-mischief.github.io/goodwill/data/goodwill.json',
  events:        'https://mission-mischief.github.io/city-events/data/events.json',
  care:          'https://mission-mischief.github.io/care/data/seniors.json',
  laws:          'https://mission-mischief.github.io/legal/data/ordinances-cards.json',
  coffee:        'https://mission-mischief.github.io/coffee/data/coffee.json',
  food:          'https://mission-mischief.github.io/food/data/food.json',
  retail:        'https://mission-mischief.github.io/retail/data/retail.json',
  health:        'https://mission-mischief.github.io/health/data/health.json',
  pet:           'https://mission-mischief.github.io/pet/data/pet.json',
  entertainment: 'https://mission-mischief.github.io/entertainment/data/entertainment.json',
  brands:        'https://mission-mischief.github.io/brands/data/brands.json',
  music:         'https://mission-mischief.github.io/mission-music/data/music.json',
  content:       'https://mission-mischief.github.io/mission-content/data/content.json',
};
```

Cached in localStorage with a 24-hour TTL. Refreshed on next session after expiry.

---

## Status Key

| Symbol | Meaning |
|---|---|
| ✅ | Done and verified |
| ⏳ | Built locally, needs GitHub Pages verification before deleting |
| 🔲 | Not started yet |
