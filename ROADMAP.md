# Mission Mischief -- Full Rebuild Roadmap
*Locked vision. Build order. No fluff.*

---

## The Big Picture

Mission Mischief is a **community discovery engine disguised as a chaos game.**

- 72 mission templates x hundreds of real nearby locations = infinite unique cards
- Every card is a one-of-a-kind generated moment that has never existed before
- Libraries, museums, shelters get free foot traffic from a younger generation
- A live map fills up with real proof pins from real people at real places
- The confession hashtag is the fingerprint of that exact card -- never repeated
- The chaos is the delivery mechanism for something genuinely good

There is plenty of trash in the world to pickup.

---

## Game Design -- Locked Decisions

### Points
- All missions: **5pts**
- Big goodwill missions (blood donation, senior visit, children's hospital, shelter volunteer): **10pts**
- Home Alone missions: **3pts**
- Skip penalty: **-3pts** (floor is 0, requires 3+ pts to skip)
- PWA install mission: **3pts**

### Mission Types
| Type | Source | Behavior |
|---|---|---|
| `prank` | missions-database.csv | Standard -- assigned by location |
| `goodwill` | missions-database.csv | Standard -- assigned by location |
| `special` | missions-database.csv | Standard -- no location required |
| `setup` | missions-database.csv | Onboarding only -- not random |
| `skip` | missions-database.csv | Trash/recycling -- always available |
| `quote` | missionmischief-content/data/movie-quotes.csv | Random quote at runtime, video proof |
| `tvquote` | missionmischief-content/data/tv-quotes.csv | Random TV/cartoon/John Wayne quote at runtime, video proof |
| `home` | missionmischief-content/data/home-missions.csv | Random home mission at runtime, 3pts, video proof |
| `tiktok` | missionmischief-content/data/tiktok-challenges.csv | Random challenge at runtime, video proof |
| `law` | ordinances-cards.json | Random law at runtime, photo + video proof |

### No Badges
Dropped entirely. Points + map pins are the reward. BMC button on map pins = beer money for great content.

### Every-5th Mission Mechanic
Every 5th mission dealt is always M73 or M74 — not a random draw.

| Mission | ID | Location | Proof |
|---|---|---|---|
| Got A Minute | M73 | Elder care facility | Photo of person or story artifact + first comment |
| Who's A Good Boy | M74 | Animal shelter | Photo of animal (required) + first comment |

**Location logic:**
- Check `care` pool first — closest senior facility within radius
- Fall back to `shelters` if no care facility in range
- If both exist, whichever is closer wins
- 10pt missions — skip penalty matches: beer, trash, or recycling
- `repeatable: true` — same mission card, different person/animal every time

**Engine trigger:**
- Mission counter tracked in localStorage
- Every time counter hits a multiple of 5, deal M73 or M74 instead of random draw
- Alternate between the two or pick by closest location — TBD at build time
- Counter resets are not a thing — it just keeps going

**Proof structure:**
- M73: photo optional of person, or any image representing their story. First comment is the story. Freeform. Example given in directions.
- M74: photo of animal is mandatory. First comment: name, age, pronoun, story.

### Infinite Play
No cap. Quote/home/tiktok/law missions are infinite random pools. Skip missions infinitely repeatable.

### Safety Bumpers
`unsafe_locations` column blocks loud/prank missions from `elder_care` and `childrens_hospital`.
M64/M65 senior/children's hospital visits are goodwill-only, quiet, respectful.

### Skip Mechanic
- -3pts (requires 3+ pts, floor is 0)
- Trash bag pickup (5pts + clears debt)
- Recycling run (5pts + clears debt)
- Buy Mayhem a beer (free skip via BMC)
- Skip option receipt posted in first comment of failure video. No approval gate. Bounty hunters verify after the fact.

### BMC as Reward
Players set BMC URL in onboarding. Every map pin shows "Buy them a beer" button if they have BMC set.
Organic beer money for great content. No nominations.

---

## Mission Database -- Current State

**File:** `missions-database.csv`
**Count:** 72 missions

| ID Range | Type | Notes |
|---|---|---|
| M1-M3 | setup | Onboarding only |
| M4-M65 | prank / goodwill / special | Core game missions |
| M66 | quote | Random from movie-quotes.csv (80 quotes) |
| M67 | home | Random from home-missions.csv (59 missions) |
| M68-M69 | skip | Trash bag + recycling |
| M70 | tiktok | Random from tiktok-challenges.csv (35 challenges) |
| M71 | law | Random from ordinances-cards.json (250 laws, 50 states) |
| M72 | tvquote | Random from tv-quotes.csv (88 quotes) |

**Columns:** id, title, type, points, location_types, safe_locations, unsafe_locations, home_ok, cost, proof_type, repeatable, directions, youtube_url, hashtag

`youtube_url` column ready for example video links -- surfaces as "Watch the example" button on mission card.

---

## Random Pool Files

All content CSVs live in `missionmischief-content` repo. Served via GitHub Pages. Merged into `content.json` by `scripts/merge.js`.

| File | Type | Count | Notes |
|---|---|---|---|
| `data/movie-quotes.csv` | `quote` | 80 | action column tells player what to do |
| `data/tv-quotes.csv` | `tvquote` | 88 | TV/cartoon/John Wayne -- same schema |
| `data/home-missions.csv` | `home` | 59 | Dances, songs, raps, crafts, performs |
| `data/tiktok-challenges.csv` | `tiktok` | 35 | Viral classics + originals |
| `ordinances-cards.json` | `law` | 250 | Lives in `legal` repo -- generated by classify.js |

**Game endpoint:** `https://mission-mischief.github.io/mission-content/data/content.json`

---

## The Data Architecture

Each location type lives in its own GitHub repo, served via GitHub Pages as flat JSON.
Mission Mischief fetches what it needs. No database. No AWS. No cost.

### How Mission Mischief consumes it
```js
const DATA_SOURCES = {
  libraries:     'https://missionmischief-libraries.github.io/data/libraries.json',
  museums:       'https://missionmischief-museums.github.io/data/museums.json',
  shelters:      'https://missionmischief-shelters.github.io/data/shelters.json',
  goodwill:      'https://mission-mischief.github.io/goodwill/data/goodwill.json',
  events:        'https://missionmischief-events.github.io/data/events.json',
  care:          'https://mission-mischief.github.io/care/data/seniors.json',
  laws:          'https://mission-mischief.github.io/legal/data/ordinances-cards.json',
  content:       'https://mission-mischief.github.io/mission-content/data/content.json',
  coffee:        'https://mission-mischief.github.io/coffee/data/coffee.json',
  food:          'https://mission-mischief.github.io/food/data/food.json',
  retail:        'https://mission-mischief.github.io/retail/data/retail.json',
  health:        'https://mission-mischief.github.io/health/data/health.json',
  pet:           'https://mission-mischief.github.io/pet/data/pet.json',
  entertainment: 'https://mission-mischief.github.io/entertainment/data/entertainment.json',
  brands:        'https://mission-mischief.github.io/brands/data/brands.json',
};
```
Cached in localStorage with a 24-hour TTL. Refreshed on next session after expiry.

### Location schema (all repos share this shape)
```json
{
  "id": "lib_ca_riverside_001",
  "name": "Riverside Public Library",
  "type": "library",
  "address": "3581 Mission Inn Ave, Riverside, CA 92501",
  "city": "Riverside",
  "state": "CA",
  "lat": 33.9806,
  "lng": -117.3755,
  "website": "https://www.riversideca.gov/library",
  "hasEvents": true,
  "lastUpdated": "2025-01-01"
}
```

---

## Data Repo Status

### Civic & Community Repos

| Repo | URL | Records | Status |
|---|---|---|---|
| `missionmischief-libraries` | `/data/libraries.json` | 19,413 | Done |
| `missionmischief-museums` | `/data/museums.json` | 19,670 | Done |
| `missionmischief-shelters` | `/data/shelters.json` | 23,739 | Done |
| `missionmischief-goodwill` | `/data/goodwill.json` | 2,534 | Done |
| `missionmischief-care` | `/data/seniors.json` | 638 | Done (senior centers + children's hospitals) |
| `missionmischief-events` | `/data/events.json` | -- | Not built yet |

### Laws Repo

| Repo | URL | Records | Status |
|---|---|---|---|
| `legal` *(named by mistake)* | `/data/ordinances.json` | 250 | Done -- tight scorer, all 50 states |
| | `/data/ordinances-cards.json` | 250 | Done -- classify.js ran |

250 laws across all 50 states. One-and-done dataset. No scheduled refresh.
Card mechanic: "MARK SAFE FROM [bill number]" -- player holds up a sign (photo) + reads it out loud (video).

### Brand Repos (Overture Maps / AWS Athena)

| Repo | URL | Records | Status |
|---|---|---|---|
| `missionmischief-coffee` | `/data/coffee.json` | -- | Done |
| `missionmischief-food` | `/data/food.json` | 90,102 | Done |
| `missionmischief-retail` | `/data/retail.json` | 51,985 | Done |
| `missionmischief-health` | `/data/health.json` | 17,368 | Done |
| `missionmischief-pet` | `/data/pet.json` | 3,084 | Done |
| `missionmischief-entertainment` | `/data/entertainment.json` | 3,116 | Done |
| `missionmischief-brands` | `/data/brands.json` | 17,262 | Done |

All brand repos use Overture Maps via AWS Athena. Org-level secrets set. See NOTES.md for confirmed working query pattern and geometry parser.

### Content Repo

| Repo | URL | Records | Status |
|---|---|---|---|
| `mission-content` | `https://mission-mischief.github.io/mission-content/data/content.json` | 262 | Done |

---

## Page Structure

Each function gets its own page for easier debugging.

```
pages/mission/
pages/skip/
pages/proof/
pages/bail/
pages/jail/
pages/profile/
pages/map/
pages/leaderboard/
```

Dark theme: #111 / #333 / #ff4444 / #04aa6d. Bottom nav pattern.
Reference: C:\Users\uthin\Desktop\mission-mischief (original game -- kept for design reference only).

---

## Phase 1 -- Onboarding

**Goal:** Kill every form field except name. Location is the game.

### Flow
1. Landing -> JOIN THE CHAOS
2. navigator.geolocation.getCurrentPosition()
3. Allow -> reverse geocode silently -> name entry -> FAFO -> done
4. Deny -> hard wall, full screen:
   "This game requires your location to place you on the map and find missions near you. If that's not for you -- this game isn't for you."
   No workaround. No manual entry. No fallback.
5. Name is the only text input
6. QR code upload stays
7. Radius preference set during onboarding: 0 / 10 / 25 / 50 / 100 miles
8. BMC URL -- optional, set here. Powers the "Buy them a beer" button on map pins.

### Radius -- always visible in UI
- Radius selector is a persistent control on the mission screen — not buried in settings
- One tap to change, takes effect on the next mission deal
- Displayed as a pill/badge near the GIVE ME A MISSION button: "10 mi"
- Tapping the pill opens the same 5-option picker from onboarding: Home / 10 / 25 / 50 / 100 mi
- Selection saves immediately to `Storage.setRadius()` — persists across sessions
- 0 miles = home missions only (home warning re-checks if not already acknowledged)

### 0 Mile Radius -- Home Warning
When player selects 0 miles, a warning box fires before any mission is dealt:

"Heads up -- at 0 miles, your missions will be based at your home location. Every pin -- completed or failed -- drops at your address on the Chaos Map. Your neighbors will know."

- Checkbox: "I acknowledge [privacy policy link] -- my neighbors will know how pathetic I am"
- Must check to proceed
- One-time acknowledgment per session -- not every single mission
- Pins at home coordinates are permanent on the Chaos Map -- completed AND failed
- Player can change radius at any time -- takes effect on next mission

### Failed mission pin location
- Standard missions -> pin drops at the **assigned location coordinates** (where they were supposed to go)
- Home missions (0 mile radius) -> pin drops at **player coordinates**
- No pin for home missions unless player has acknowledged the 0 mile warning

### Files
- `unlock.html` -- gut dropdown stack, replace with geolocation + reverse geocode
- `assets/js/storage.js` -- store lat/lng, radius preference, BMC URL, home warning acknowledgment

---

## Phase 1B -- PWA Install as a Mission

- Title: "Follow Directions Like a Kindergartener"
- 3pts. Mayhem: EXCITED.
- Android: `beforeinstallprompt` event triggers native install prompt
- iOS: detect `window.navigator.standalone` -- if already installed, skip + auto-award
- Hashtag: #missionmischiefifolloweddirectionswellandgot3pointslikeakindergartenerYEAHME

### Files
- New: `core-game-files/install-mission.html`
- `assets/js/storage.js` -- track PWA install completion

## Phase 1C -- BMC Setup as a Mission

- Fires early in the game — one of the first few missions dealt after FAFO
- Title: something like "Set Up Your Tip Jar" or "Get Paid for Your Chaos"
- Player sets their Buy Me a Coffee URL in-game as a mission
- 3pts. Mayhem: EXCITED.
- BMC URL saved to `storage.js` via `Storage.updateUser({ bmcUrl })`
- Powers the "Buy them a beer" button on every map pin they ever drop
- Skippable — but they lose the tip jar forever (or until they find the settings page)
- BMC URL removed from `location.html` onboarding — this is where it lives now

### Page design notes
- BMAC is mandatory — not optional, not skippable
- Framing: "likes don't pay" — you're about to create content, you should get paid for it
- Explain why it appears on their map pins — every pin is a tip jar opportunity
- Joke: the developer is lazy and didn't write setup instructions, but Buy Me a Coffee already did: https://help.buymeacoffee.com/en/articles/10184401-how-to-set-up-your-buy-me-a-coffee-page
- Punchline: the URL validation isn't lazy (surprisingly, the developer really is lazy) — and here we are
- URL validation: must start with `https://buymeacoffee.com/` + at least one character after the slash
- No live 200 check — CORS blocks it from the browser. Format validation catches 99% of bad inputs.
- Can't fake a valid-looking URL without breaking your own pin, so format-only is fine

---

## Phase 2 -- FAFO / Legal

- Mugshot stays. Funny ToS stays.
- FAFO fires after geolocation granted, not before.
- Booking board gets detected city injected: "Jurisdiction: Riverside, CA"

### Files
- `core-game-files/funny-tos.html` -- inject detected city

---

## Phase 3 -- Mission Card Engine + The Panic Mechanic

**Goal:** Random card generation. Every card is a one-of-a-kind generated moment. Every failed mission is a complete piece of content. Same flow for every mission type -- no special cases.

### Universal mission flow -- every mission type, no exceptions

**Step 1 -- Location revealed, mission hidden**
- Player taps GIVE ME A MISSION
- Location revealed: name, distance, direction
- Mission details hidden -- they don't know what they're doing yet
- Two buttons: Accept Location or Decline Location
- Decline -> skip options screen immediately, take the L before even leaving

**Step 2 -- Travel to location**
- Player travels to assigned location
- App shows name + distance updating as they move

**Step 3 -- I'm Here**
- Player taps "I'm Here, Give Me My Mission"
- Three tier GPS check:

| Tier | Condition | Behavior |
|---|---|---|
| Green | Within range | Tap freely, no friction |
| Yellow | Outside range but close | Tappable -- "You look a little far... Mayhem is watching" -- logs distance gap for bounty hunters |
| Red | Beyond 0.5 miles | Locked -- "Get off your couch." |

- GPS coordinates logged on every tap regardless of tier
- Bounty hunters can see the distance gap
- Soft check handles spotty service without removing accountability

**Step 4 -- Camera permission**
- Fires every single mission -- not once ever
- Prompt copy = the terms update mechanism. Change the copy, link to latest privacy policy. No app update needed to stay compliant with new state laws.
- Camera starts recording audio+video immediately on grant
- They are already on camera before anything is revealed
- The mumbling IS the content

**Step 5 -- 3 second chaos mashup animation**
- System mashes up the mission visually while camera rolls

**Step 6 -- Mission revealed**
- For quote/tvquote -> random row from content.json
- For home -> random row from content.json
- For tiktok -> random row from content.json
- For law -> random row from ordinances-cards.json
- For sing/rap/dance -> song title shown, YouTube loads, section still hidden
- For all others -> location already assigned, mission text injected Mad Libs style

**Step 7 -- 10 second timer**
- Starts immediately on mission reveal
- Visible, loud, stressful
- Accept or the clock runs out

**Step 8A -- Accept**
- Mission starts
- Player does the mission on their own time, own camera
- Records themselves, posts to social
- Returns to app, submits post URL
- Hashtag stack unlocks on submit
- Performance video is the map pin

**Step 8B -- Reject or timer runs out -> FAILED**
- 13 second video locked (3s mashup + reveal + 10s timer)
- That recording is the proof of failure
- Must submit that video from location -- GPS checked on submit
- Skip options screen appears -- failed mission card shown at top as permanent shame
- Must select one and complete it before progressing:
  - -3pts -- costs points, instant
  - Trash bag pickup -- 5pts + clears debt, photo proof
  - Recycling run -- 5pts + clears debt, photo proof
  - Buy Mayhem a beer -- free skip, BMC screenshot proof
- Skip option receipt posted in first comment of the failure video
- Reaction video is the map pin
- Player can exit app -- comes back to same skip options screen, nothing else accessible
- No max debts -- stack as many as you want. There is plenty of trash in the world to pickup.

### Music missions — LRC-driven clip selection
- 30 songs in `mission-music` repo, each with a timestamped `.lrc` file
- Song is randomly assigned — player has no idea what's coming
- Clip selected by parsing the LRC: find runs of 2-4 consecutive non-empty lines, pick a random run
- No hardcoded skip windows — the LRC drives start time, end time, and lyrics display
- YouTube seekTo(startTime), plays until end of the selected run (~2-4 lines), then stops
- Lyrics scroll in sync using LRC timestamps — "No promises they are correct" disclaimer shown
- Rap God is in the pool. Landing on the fast section is part of the chaos. Not a bug.

**The full music mission flow:**
1. Player gets a music card: "You will be assigned a random song clip and have to sing it where you stand. We will try to give you lyrics. No promises they are correct."
2. Two buttons: Accept or Reject
3. Reject -> skip options screen, take the L
4. Accept -> camera starts immediately, front-facing — they are already being recorded
5. Song title and artist reveal on screen — their reaction face is already captured, that's the content
6. Old school grayscale TV countdown: film grain, bad splice effect, 3-2-1 clock whirl, Mayhem blank stare grayscale in center
7. Song clip plays via YouTube IFrame API — music audible, lyrics scrolling on screen
8. They sing. Camera records them only — mic input only, no system audio captured
9. Clip ends automatically when the LRC run is done
10. Recording auto-downloads to their phone
11. Upload screen: "No redos." Submit the clip or bail — those are the only two options

**Technical notes for build:**
- Front camera (`facingMode: 'user'`) so they see themselves + lyrics as a teleprompter
- Web Audio API: capture mic stream only, not system audio — YouTube plays through speakers
- MediaRecorder on mic stream → Blob → auto-download via `<a download>` on stop
- LRC parser: strip header tags, split into `[mm:ss.xx] text` pairs, filter empty lines, find consecutive runs
- YouTube IFrame API: `seekTo(startSec)`, listen for `onStateChange` to stop at endSec
- The reaction moment between reveal and countdown is unguarded — camera was already rolling

### Song missions — random seek
- YouTube IFrame API seekTo(seconds) -- random within safe window
- Skip first 15 seconds (intros) and last 30 seconds (fade-outs)
- Section hidden until they tap I'm Here -- no practice
- Nobody gets the same section -- two people doing Livin' on a Prayer get completely different spots
- Landing on the key change is a death sentence and everyone knows it
- After I'm Here: camera starts -> Watch & Listen button -> YouTube plays their section -> sample stops -> 10 second timer starts -> they perform -> video locked
- Two buttons after playback: Submit Performance or Bail on Mission
- Bail -> reaction video is the proof, skip options screen, receipt in first comment
- No redo. Submit or bail. Those are the only two options.

### Events missions
M75 fires whenever the assigned location type is `events`. One mission, infinite variations because the `[BLANK]` is randomly filled at runtime.

**The blank pool — runtime random pick:**
- favorite color
- favorite dinosaur
- favorite shoe
- whether you grew up with Pumped Up Kicks
- favorite cereal mascot
- your go-to karaoke song
- the last thing you Googled
- your most controversial food opinion
- favorite decade you didn't live in
- the movie you've seen the most times
- your spirit animal and why it's wrong
- whether a hot dog is a sandwich

Proof is a photo at the event. First comment optional — no story required, just show up and be a human. Then go enjoy the event. Mission over.

- Succeeded -> performance video is the pin
- Failed/bailed -> reaction video is the pin
- Home missions at 0 mile radius -> pin at player coordinates (acknowledged in home warning)

### The failed mission post structure
- Post: reaction/panic video (13 seconds)
- Post hashtags: #missionmischieffailed + mission slug + skip option chosen
- First comment: skip option proof (BMC screenshot, trash photo, recycling photo)
- Bounty hunters see the full story without leaving the post

### Road trip mode
- 100 mile radius + driving = mission pool shifts automatically as GPS updates
- No code changes needed -- it already works that way
- The map at the end of a road trip is a literal chaos travel journal
- Waffle House missions, diner missions, law missions crossing state lines -- the cards completely change

### Completed missions -> Rap Sheet
- Styled like an actual booking record
- Each entry: mission name, real location, date, points, link to post

### Files
- `pages/mission/index.html` -- full build
- `pages/mission/mission.js` -- card engine, camera, timer, GPS tiers, random pool logic, hashtag stack
- `pages/skip/index.html` -- skip options screen, debt stack, failed mission card at top

---

## Phase 3B -- The Event Crawler

**Goal:** Monthly free events from libraries, museums, and city calendars at scale.

### Strategy
Phase 1 + Phase 2 sitemap scripts (already built) produce `sitemap_urls_events.csv`.
That feeds the event crawler which classifies each site and scrapes monthly.

### Calendar system detection

| System | Signal | Method |
|---|---|---|
| LibCal | libcal.com in source | LibCal public API |
| Google Calendar | calendar.google.com/calendar/embed | Public iCal feed |
| Eventbrite | eventbrite.com links | Eventbrite API free tier |
| WordPress Events | tribe_events in source | JSON-LD or RSS |
| Plain HTML | No system detected | Flag for custom scraper |
| No events | No signals | Mark hasEvents: false, skip |

### Monthly GitHub Action
```yaml
schedule:
  - cron: '0 3 1 * *'   # 3AM, 1st of every month
```

---

## Phase 4 -- Submission Flow

1. Player posts to social with hashtag stack
2. Returns, pastes post URL
3. Platform auto-detected from URL -> matching icon shown
4. oEmbed preview loads (X/Twitter, TikTok -- hotlinked from CDN, $0)
5. "This is what appears on your map pin" shown before confirm
6. On confirm -> hashtag stack unlocks -> COPY YOUR HASHTAGS

### Files
- `pages/proof/index.html`
- `assets/js/direct-submission.js`

---

## Phase 4B -- The Bail System

### Skip economy
| State | Action | Cost |
|---|---|---|
| Has 3+ pts | Skip button active | -3pts |
| Under 3 pts | Skip -> "Post Bail" | Buy Mayhem a beer on BMC |

### Bail flow
1. Tap Post Bail
2. Step 1: Buy Mayhem a beer -> opens buymeacoffee.com/mayhem_
3. Step 2: Leave groveling comment on BMC with username (pre-written apology, copy button)
4. Step 3: Download Joker card -> post -> submit URL -> new mission dealt

### The Joker card
```
RELEASED ON BAIL
Bail Ledger: buymeacoffee.com/mayhem_
Username: [username]
Cannot be Bounty Hunted.
Can absolutely be judged.
```

### Groveling apology pool -- 17 variations (random pick)
BMC only allows comments from people who have actually purchased. The comment wall becomes a public bail ledger.
Bounty hunters scrolling for skippers will hit traps.

Traps (short, suspicious, bait):
- "Thanks, man."
- "thumbs up"
- "great page"
- "love the content keep it up"
- "beer emoji"

### Files
- `pages/bail/index.html`
- `pages/bail/bail.js` -- apology pool, Joker card generation

---

## Phase 5 -- Chaos Map

- Leaflet.js + Stadia Alidade Smooth Dark tiles (free)
- Full viewport on mobile
- Pins cluster when zoomed out (Leaflet.markercluster)

### Map Filters -- discuss later
Filters are a planned feature. Full discussion deferred. Known use cases to design around:
- Road trip mode -- pin trail as a travel record, filterable by date range
- More filter ideas TBD

### Pin image strategy
| Platform | Pin Image | Method |
|---|---|---|
| X / Twitter | oEmbed thumbnail | Hotlinked from Twitter CDN -- $0 |
| TikTok | oEmbed thumbnail | Hotlinked from TikTok CDN -- $0 |
| Instagram | Instagram SVG | Embed loads in popup |
| Facebook / fallback | Random Mayhem PNG | Seeded by username hash |

### Pin popup
- Hero image: player's mission photo/video thumbnail (from proof submission)
- Mission name below hero
- Brief mission description below that
- Bottom row: social icon (links to their post) + beer icon (links to their BMAC) + star rating for that location
- Both social and BMAC are required at account setup — always present, no conditional rendering
- Star rating: 1-5 stars, collected on each mission submission, aggregates per locationId
- Rating framing: "would you recommend this spot for a mission" — not a Yelp review
- Mission count per location: "14 missions completed here" — turns locations into landmarks
- Failed pin styling distinct from completed pin styling
- Instagram: iframe embed loads here

#### Open questions (decide when building pages/map/)
1. Map library — Leaflet assumed, confirm before build
2. Popup trigger — tap a pin on map, or a separate completed mission card page?
3. Hero image source — camera-capture.js photo, or oEmbed thumbnail from social post?
4. Star rating timing — on proof submission, or separate tap on the pin after the fact?
5. Chaos Map scope — all players' pins globally, or current player's history only, or both with a filter?

### Files
- `pages/map/index.html`
- `assets/js/chaos-map.js`

---

## Phase 5B -- Location QA (Crowdsourced)

Checkbox on submission: "This location is permanently closed or doesn't exist"

If checked:
- Proof = selfie at the address
- 1pt (showed up) or 3pts (showed up + flipped off camera)
- Hashtag: #missionmischiefdeveloperneedstodotheirdamnjobandfixthislocation
- Captures player GPS + location record + timestamp -> emails admin
- 3 reports on same locationId -> auto-flag, stops being assigned

### Files
- `assets/js/direct-submission.js`

---

## Phase 5C -- Location Rating

Emoji picker on submission: 1-5
Ratings aggregate on location record. High-rated locations weighted slightly higher in card generation.

---

## Phase 5D -- Mission Finance Tracker

**Goal:** Let players track what they spent, what they donated, and what they earned — in the game's voice, not TurboTax's.

### What gets tracked
- **Money spent** — any mission with a purchase prompt (socks, plant, pie, etc). Optional input: "How much did that cost you?"
- **Donated item value** — any mission with a donation. Optional input: "What's it worth?"
- **BMAC earned** — manual input or pulled from their BMAC URL if they share it. "How much did Mayhem's fans tip you this month?"

### IRS 501(c)(3) verification
- On any donation mission, show a link to IRS Tax Exempt Organization Search for that location
- `https://www.irs.gov/charities-non-profits/tax-exempt-organization-search`
- Don't auto-verify — just give them the tool. They confirm it themselves.
- Goodwill, Salvation Army, shelters, libraries, museums — all likely 501(c)(3). Let the IRS confirm it.

### Dashboard display
- Running totals: spent / donated / earned
- End of year summary: "You spent $340 on missions, donated $180 to verified nonprofits, and made $47 on BMAC."
- That's a story worth posting. That's the flywheel — people posting their BMAC earnings drives more players.

### Voice
- "How much did that cost you? For your records, not ours. We're not the IRS."
- "Goodwill is a 501(c)(3). That sock puppet might be a tax write-off. We're not accountants."
- "Track it or don't. Mayhem doesn't judge. The IRS might."
- Disclaimer on dashboard: "This is not tax advice. Consult a real human who went to school for this."

### What NOT to do
- Never say "tax advice" anywhere
- Never calculate deductions — just track amounts
- Never store financial data server-side — localStorage only, their data, their device

### Files
- `assets/js/storage.js` — add finance tracking methods
- `pages/profile/index.html` — dashboard finance summary section

---

## Phase 6 -- Badge & Visual Refresh

- Badges render as scratch cards -- hidden until earned, scratch animation on unlock
- Rap Sheet styled as actual booking record
- Mayhem expression on dashboard wired to live player state
- Crown of Chaos dramatic reveal

---

## Phase 7 -- @missionmischief Auto-Response Bot

- Monitors #missionmischief mentions (X/Twitter API free tier)
- Parses confession hashtag -> extracts mission slug + location slug
- Fires Mad Libs reply from @missionmischief
- Runs on AWS Lambda + EventBridge schedule (cost control)

### Files
- New repo: `missionmischief-bot`

---

## Phase 8 -- Institution Onboarding (Self-Verification)

URL: missionmischief.online/institutions

Institutions self-verify against public directories via Bright Data CDP.
Match confidence >= 70% -> verified instantly. No manual review. No waiting on Shannon.

What verification gets them:
- Verified badge on all map pins at their location
- Direct event submission -- bypass the monthly crawler
- Monthly report: visits, ratings, missions completed
- @missionmischief welcome shoutout
- Featured in "Verified Chaos Spots" map filter

Buy the Dev a Beer appears in 3 places: institutions.html, institution-dashboard.html, monthly report email. Non-negotiable.

### Files
- New: `institutions.html`
- New: `institution-dashboard.html`
- `missionmischief-institutions/lambda/verify-institution.py`

---

## Unplanned Feature — "Free Shit To Do Right Now"

A page that uses the player's location + radius + current time to surface what's open near them right now.
All the data already exists — libraries, museums, shelters, coffee, food, entertainment, events.
Filter by open now (using hours data where available), sort by distance, show as a simple list.
No mission required. Just genuinely useful. Could be a tab on the map page or its own page.
Good for retention — player opens the app even when they don't want to do a mission.

**Page:** `pages/nearby/index.html`
**Data:** libraries, museums, shelters, goodwill, care, coffee, food, retail, entertainment, events
**Logic:** haversine distance filter → open now filter → sort by distance → render list
**Trigger:** bottom nav icon, or a card on the mission screen between deals

---

## Build Order

| Phase | What | Dependency | Status |
|---|---|---|---|
| Data | All data repos | None | Done |
| Content | mission-content repo | CSVs done | Done — live at GitHub Pages |
| Events | City events (22,569 records) | — | Done — live at GitHub Pages |
| 1 | Geolocation onboarding | None | Not started |
| 1B | PWA install mission | Phase 1 | Not started |
| 2 | FAFO city injection | Phase 1 | Not started |
| 3 | Mission card engine + panic mechanic | Data repos live | Not started |
| 3B | Event crawler | Phase 1 sitemap data | Not started |
| 4 | Submission flow | Phase 3 | Not started |
| 4B | Bail system | Phase 4 | Not started |
| 5 | Chaos Map | Phase 4 | Not started |
| 5B | Location QA | Phase 5 | Not started |
| 5C | Location rating | Phase 5 | Not started |
| 6 | Badge scratch cards + Rap Sheet | Phase 3 | Not started |
| 7 | Auto-response bot | Phase 4 | Not started |
| 8 | Institution self-verification | Phase 5 | Deferred — after game ships |

---

## Repo Index

### Civic & Community
| Repo | Source | Records | Refresh |
|---|---|---|---|
| `missionmischief-libraries` | Overpass/OSM | 19,413 | Weekly |
| `missionmischief-museums` | Overpass/OSM | 19,670 | Weekly |
| `missionmischief-shelters` | Petfinder API | 23,739 | Weekly |
| `missionmischief-goodwill` | Overpass (per-state chunked) | 2,534 | Monthly |
| `missionmischief-care` | Overpass (senior centers + children's hospitals) | 638 | Monthly |
| `mission-content` | Manual -- quotes, TV, home, tiktok | 262 | Manual |
| `missionmischief-events` | LibCal / Google Cal / Eventbrite | -- | Monthly |
| `legal` *(missionmischief-laws)* | LegiScan API | 250 | One-and-done |

### Brand (Overture Maps / AWS Athena)
| Repo | Records | Refresh |
|---|---|---|
| `missionmischief-coffee` | -- | Quarterly |
| `missionmischief-food` | 90,102 | Quarterly |
| `missionmischief-retail` | 51,985 | Quarterly |
| `missionmischief-health` | 17,368 | Quarterly |
| `missionmischief-pet` | 3,084 | Quarterly |
| `missionmischief-entertainment` | 3,116 | Quarterly |
| `missionmischief-brands` | 17,262 | Quarterly |

### Systems
| Repo | Purpose | Status |
|---|---|---|
| `mission-content` | Random pool content repo | Done — live |
| `missionmischief-institutions` | Institution self-verification + dashboard | Deferred — build after game ships |
| `missionmischief-bot` | @missionmischief auto-response bot | Not built |
| `mission-mischief` | The game itself | Live at missionmischief.online |

---

## What This Becomes

Libraries and museums have been trying to reach younger audiences for years.
Mission Mischief sends them there to do something ridiculous and kind.
The institution gets foot traffic. The player gets a unique card that has never existed before.
The map gets a pin. The hashtag blockchain gets a new unique record.
Everyone wins.

**72 templates. Infinite cards. USA first. Deep. Then expand.**

There is plenty of trash in the world to pickup.
