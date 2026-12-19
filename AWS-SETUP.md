# Mission Mischief — AWS Setup Notes
*For the dev, for the nerd who finds this, for future me who forgot everything.*

---

## What's Running in AWS

Surprisingly little. That's the point.
Most of this game runs on GitHub Pages and free APIs.
AWS is only here for Athena + the Overture Maps brand data pipeline.

---

## Account

- Root account in use (yes I know, don't @ me, it's a side project)
- Region for Athena: `us-east-1`
- Overture Maps data lives in: `us-west-2` (that's their bucket, not ours)

---

## IAM

### User: `missionmischief-github-actions`
- Created for GitHub Actions workflows only
- Never used interactively
- Policy: `missionmischief-github-actions-policy` (custom, least privilege)

### What the policy allows
- Athena: start/get/stop query executions
- Glue: read + create databases and tables
- S3: read/write to our bucket + read from Overture's public bucket (`overturemaps-us-west-2`)

### What the policy does NOT allow
- Everything else. No EC2, no Lambda, no IAM changes, no billing.
- If a brand repo script tries to do something outside this scope it will fail loudly.

---

## S3

### Bucket: `mission-mischief-raw-data-170377509849`
- Region: `us-east-1` (null LocationConstraint = us-east-1)
- Created before this setup — was already there
- Two purposes:
  1. `athena-results/` prefix — Athena query output lands here
  2. Any future raw data storage if needed

### Athena output location
```
s3://mission-mischief-raw-data-170377509849/athena-results/
```
Set on the `primary` workgroup via `update-work-group`.

---

## Athena

### Database: `overture`
### Table: `overture.places`

Points at Overture Maps public S3 bucket — we don't pay for storage,
we just query their data. Athena charges per TB scanned (~$5/TB).
Brand repo queries use `LIMIT` and `WHERE` filters to keep scans small.
Quarterly runs across all 7 repos should cost pennies.

### Overture release in use
```
s3://overturemaps-us-west-2/release/2026-11-18.0/theme=places/type=place/
```

### When Overture releases a new version
1. Check `aws s3 ls s3://overturemaps-us-west-2/release/ --region us-west-2`
2. Update the LOCATION path in the table:
```sql
ALTER TABLE overture.places
SET LOCATION 's3://overturemaps-us-west-2/release/[NEW-RELEASE]/theme=places/type=place/';
```
3. All 7 brand repos pick it up automatically on next run — no other changes needed.

### Confirmed working query pattern
```sql
SELECT
  names.primary AS name,
  addresses[1].locality AS city,
  addresses[1].region AS state,
  categories.primary AS category
FROM overture.places
WHERE names.primary LIKE '%Starbucks%'
  AND addresses[1].country = 'US'
LIMIT 5
```
Returned real Starbucks locations in Hawaii on first run. Pipeline confirmed.

### Schema columns (as of 2026-11-18.0 release)
```
id          STRING
version     INT
names       STRUCT<primary:STRING>
categories  STRUCT<primary:STRING, alternate:ARRAY<STRING>>
confidence  DOUBLE
websites    ARRAY<STRING>
phones      ARRAY<STRING>
brand       STRUCT<wikidata:STRING, names:STRUCT<primary:STRING>>
addresses   ARRAY<STRUCT<freeform, locality, postcode, region, country>>
geometry    STRING
```

---

## GitHub Secrets

### Org-level (inherited by all public repos in mission-mischief org)
```
AWS_ACCESS_KEY_ID      — IAM access key for missionmischief-github-actions
AWS_SECRET_ACCESS_KEY  — IAM secret key for missionmischief-github-actions
ATHENA_OUTPUT_BUCKET   — mission-mischief-raw-data-170377509849
```
Set at: GitHub → mission-mischief org → Settings → Secrets → Actions → Organization secrets

### Repo-level (set per repo, not inherited)
```
LEGISCAN_KEY  — set on missionmischief-laws only
               get free key at legiscan.com/legiscan
```

---

## Repos That Use AWS (brand data via Athena)

| Repo | What it queries |
|---|---|
| `missionmischief-coffee` | Starbucks, Dunkin', Dutch Bros, Peet's, Tim Hortons, Caribou, Coffee Bean |
| `missionmischief-food` | McDonald's, Taco Bell, Chick-fil-A, Waffle House, Denny's, Walmart grocery + more |
| `missionmischief-retail` | Home Depot, Lowe's, Foot Locker, DSW, Dollar Tree, Best Buy, Hobby Lobby + more |
| `missionmischief-health` | CVS, Walgreens, Planet Fitness, YMCA + more |
| `missionmischief-pet` | PetSmart, Petco, Pet Supplies Plus |
| `missionmischief-entertainment` | AMC, Regal, Cinemark, Dave & Buster's, AMF Bowling |
| `missionmischief-brands` | Walmart, IKEA, REI, Bass Pro, Chase, USPS + more |

All 7 stagger their GitHub Action cron by 1 hour (2AM–8AM UTC) to avoid
hammering Athena simultaneously. See each repo's ROADMAP.md for the exact cron.

---

## Repos That Use Zero AWS

Everything else. Which is most of it.

| Repo | Source | Key needed |
|---|---|---|
| `missionmischief-libraries` | Overpass API | None |
| `missionmischief-museums` | Overpass API | None |
| `missionmischief-shelters` | Petfinder API | Free Petfinder account |
| `missionmischief-goodwill` | Store locator scrape | None |
| `missionmischief-events` | LibCal / Google Cal / Eventbrite | None / free |
| `missionmischief-seniors` | Overpass + Eldercare Locator (HHS) | None |
| `missionmischief-laws` | LegiScan API | Free LegiScan account |

---

## Cost Estimate

| Service | Usage | Estimated Cost |
|---|---|---|
| Athena | 7 brand repos × quarterly runs | ~$1–5/quarter |
| S3 | Athena results storage | ~$0.01/month |
| Everything else | GitHub Pages, free APIs | $0 |

**Total: basically free.** The chaos runs on pennies.

---

## If Something Breaks

### Athena query fails in GitHub Actions
1. Check the workgroup output location is still set correctly
2. Check the Overture release path hasn't been deprecated
3. Check IAM key hasn't been rotated without updating GitHub secrets

### Overture table returns 0 results
1. The release path may be stale — check for newer release
2. Run `ALTER TABLE overture.places SET LOCATION '...'` with new path
3. Re-run the brand repo script

### IAM key needs rotation
1. IAM → Users → `missionmischief-github-actions` → Security credentials
2. Create new access key
3. Update `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in GitHub org secrets
4. Deactivate old key
5. Delete old key after confirming Actions still work

---

*Built with chaos. Maintained with duct tape. Powered by Mayhem. 🍺*
