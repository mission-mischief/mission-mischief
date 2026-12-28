# Mission Mischief — Data Repo Registry
*Last updated after city-events pipeline completion.*

---

## Civic & Community Location Repos

| Repo | JSON URL | Records | Action | Status |
|---|---|---|---|---|
| `libraries` | https://mission-mischief.github.io/libraries/data/libraries.json | 10,376 | ✅ weekly | ✅ Done |
| `museums` | https://mission-mischief.github.io/museums/data/museums.json | 19,709 | ✅ weekly | ✅ Done |
| `shelters` | https://mission-mischief.github.io/shelters/data/shelters.json | 23,738 | ✅ weekly | ✅ Done |
| `goodwill` | https://mission-mischief.github.io/goodwill/data/goodwill.json | 2,534 | — static | ✅ Done |
| `care` | https://mission-mischief.github.io/care/data/seniors.json | 7,961 | ✅ monthly | ✅ Done |
| `ymca` | https://mission-mischief.github.io/ymca-events/data/ymcas.json | 1,864 | — static | ✅ Done |
| `nurseries` | https://mission-mischief.github.io/nurseries/data/nurseries.json | 3,579 | ✅ monthly | ✅ Done |

---

## Brand Location Repos (Overture Maps / AWS Athena)

All require org-level GitHub secrets: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ATHENA_OUTPUT_BUCKET` ✅ Set

| Repo | JSON URL | Records | Action | Status |
|---|---|---|---|---|
| `coffee` | https://mission-mischief.github.io/coffee/data/coffee.json | 26,400 | ✅ quarterly | ✅ Done |
| `food` | https://mission-mischief.github.io/food/data/food.json | 90,102 | ✅ quarterly | ✅ Done |
| `retail` | https://mission-mischief.github.io/retail/data/retail.json | 53,645 | ✅ quarterly | ✅ Done |
| `health` | https://mission-mischief.github.io/health/data/health.json | 17,368 | ✅ quarterly | ✅ Done |
| `pet` | https://mission-mischief.github.io/pet/data/pet.json | 3,084 | ✅ quarterly | ✅ Done |
| `entertainment` | https://mission-mischief.github.io/entertainment/data/entertainment.json | 3,122 | ✅ quarterly | ✅ Done |
| `salvation-army` | https://mission-mischief.github.io/salvation-army/data/salvation-army.json | 3,488 | ✅ monthly | ✅ Done |
| `barnes-and-noble` | https://mission-mischief.github.io/barnes-and-noble/data/barnes-noble.json | 1,015 | ✅ monthly | ✅ Done |
| `tractor-supply` | https://mission-mischief.github.io/tractor-supply/data/tractor-supply.json | 2,494 | — static | ✅ Done |
| `cracker-barrel` | https://mission-mischief.github.io/cracker-barrel/data/cracker-barrel.json | 647 | — static | ✅ Done |

---

## Events Repos

| Repo | JSON URL | Records | Action | Status |
|---|---|---|---|---|
| `city-events` | https://mission-mischief.github.io/city-events/data/events.json | 16,337 | ✅ every other Monday 11AM UTC | ✅ Done |
| `city-events-1` | feeder — TX IL PA CT DE ME RI VT NH NV | — | ✅ every other Monday 3AM UTC | ✅ Done |
| `city-events-2` | feeder — MN WI IA OH KS IN MI MA | — | ✅ every other Monday 3AM UTC | ✅ Done |
| `city-events-3` | feeder — NY NC MO FL GA CA NJ WA NE | — | ✅ every other Monday 3AM UTC | ✅ Done |
| `city-events-4` | feeder — AL AK AZ AR CO ID KY LA MD MS MT NM ND OK OR SC SD TN UT VA WV WY | — | ✅ every other Monday 3AM UTC | ✅ Done |
| `library-events` | https://mission-mischief.github.io/library-events/data/events.json | 7,137 | ✅ fires after libraries workflow | ✅ Done |

---

## Legal / Cards Repo

| Repo | JSON URL | Records | Action | Status |
|---|---|---|---|---|
| `legal` | https://mission-mischief.github.io/legal/data/ordinances-cards.json | 250 | — static (manual refresh only) | ✅ Done |

Breakdown: `animals: 124, food: 71, local: 52, morals: 3`

---

## Music Repo

| Repo | JSON URL | Records | Action | Status |
|---|---|---|---|---|
| `mission-music` | https://mission-mischief.github.io/mission-music/data/music.json | 30 | — static | ✅ Done |

LRC files: `https://mission-mischief.github.io/mission-music/lrc/{lrc_file}`

---

## Mission Content Repo

| Repo | File | URL | Notes | Status |
|---|---|---|---|---|
| `mission-content` | `intro.json` | https://mission-mischief.github.io/mission-content/data/intro.json | 29 intro missions — slot 1 of every bundle, random pick | ✅ Done |
| `mission-content` | `missions.json` | https://mission-mischief.github.io/mission-content/data/missions.json | 259 missions — anywhere / location / home pools, slots 2-9 | ✅ Done |
| `mission-content` | `outro.json` | https://mission-mischief.github.io/mission-content/data/outro.json | Care/shelter presence missions — slot 10 of every bundle | ✅ Done |

### Mission JSON Schema

```json
{
  "mission-id": "first-mission-0001",
  "theme": "introduction",
  "type": "anywhere",
  "subtype": "",
  "title": "Intro",
  "points": "5",
  "proof_type": "video",
  "directions": "Walk up to a stranger...",
  "hashtag": "#missionmischiefintro",
  "items_needed": ""
}
```

### Bundle Slot Rules

| Slot | Source | Notes |
|---|---|---|
| 1 | `intro.json` | Random pick from 29 intro missions |
| 2-9 | `missions.json` | 8 missions — 2 karaoke (music.json + LRC), 6 from anywhere/location pool filtered by bag items |
| 10 | `outro.json` | Random pick — care (`last-mission-0001`) or shelter (`last-mission-0002`) |

### Outro Mission Types

- `last-mission-0001` — `type: care` — elder care facility, make a friend, tell them about your missions, ask what the facility needs
- `last-mission-0002` — `type: shelter` — animal shelter, make a friend, write their story as first comment, include age/gender/breed

### Bag Items → Mission Gates

| Bag Item | `items_needed` values | Missions unlocked |
|---|---|---|
| ✏️ Pen & Paper | `pen`, `paper`, `pen\|paper` | haiku, liger, empire-records, clueless |
| 🧦 Socks | `socks` | sock hands, puppet, dobby, tug of war |
| 👀 Googly Eyes | `googly-eyes` | everything everywhere missions |
| 🧸 Teddy Bear | `teddy-bear` | ted missions |
| 🖤 Duct Tape | `duct-tape` | home tool missions |

---

## Systems Repos (no data endpoint)

| Repo | Purpose | Status |
|---|---|---|
| `missionmischief-institutions` | Institution self-verification + dashboard | 🔲 Not built yet |
| `mission-mischief` | The game itself | ✅ Live at missionmischief.online |

---

## How the game consumes location data

```js
const DATA_SOURCES = {
  libraries:      'https://mission-mischief.github.io/libraries/data/libraries.json',
  museums:        'https://mission-mischief.github.io/museums/data/museums.json',
  shelters:       'https://mission-mischief.github.io/shelters/data/shelters.json',
  goodwill:       'https://mission-mischief.github.io/goodwill/data/goodwill.json',
  care:           'https://mission-mischief.github.io/care/data/seniors.json',
  ymca:           'https://mission-mischief.github.io/ymca-events/data/ymcas.json',
  nurseries:      'https://mission-mischief.github.io/nurseries/data/nurseries.json',
  city_events:    'https://mission-mischief.github.io/city-events/data/events.json',
  library_events: 'https://mission-mischief.github.io/library-events/data/events.json',
  coffee:         'https://mission-mischief.github.io/coffee/data/coffee.json',
  food:           'https://mission-mischief.github.io/food/data/food.json',
  retail:         'https://mission-mischief.github.io/retail/data/retail.json',
  health:         'https://mission-mischief.github.io/health/data/health.json',
  pet:            'https://mission-mischief.github.io/pet/data/pet.json',
  entertainment:  'https://mission-mischief.github.io/entertainment/data/entertainment.json',
  salvation_army: 'https://mission-mischief.github.io/salvation-army/data/salvation-army.json',
  barnes_noble:   'https://mission-mischief.github.io/barnes-and-noble/data/barnes-noble.json',
  tractor_supply: 'https://mission-mischief.github.io/tractor-supply/data/tractor-supply.json',
  cracker_barrel: 'https://mission-mischief.github.io/cracker-barrel/data/cracker-barrel.json',
  music:          'https://mission-mischief.github.io/mission-music/data/music.json',
  legal:          'https://mission-mischief.github.io/legal/data/ordinances-cards.json',
  intro:          'https://mission-mischief.github.io/mission-content/data/intro.json',
  missions:       'https://mission-mischief.github.io/mission-content/data/missions.json',
  outro:          'https://mission-mischief.github.io/mission-content/data/outro.json',
};
```

Cached in localStorage with a 24-hour TTL. Refreshed on next session after expiry.

---

## Status Key

| Symbol | Meaning |
|---|---|
| ✅ | Done and verified |
| ⚠️ | Live but broken |
| 🔲 | Not started / in progress |
| — | Static dataset, no scheduled action |
