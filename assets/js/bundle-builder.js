/**
 * Mission Mischief — Bundle Builder
 * Assembles a 10-slot mission bundle for a given location.
 *
 * Slot 1:    Random from every-first-mission pool
 * Slots 2-9: 8 missions from anywhere/location/home pools
 *            — 2 of those 8 are karaoke (music) missions
 *            — remaining 6 filtered by bag items + location type
 * Slot 10:   Care/shelter presence mission (hardcoded)
 *
 * Depends on: storage.js, data-sources.js, bag.js
 */

const BundleBuilder = (() => {

  const URLS = {
    intro:   'https://mission-mischief.github.io/mission-content/data/intro.json',
    missions:'https://mission-mischief.github.io/mission-content/data/missions.json',
    outro:   'https://mission-mischief.github.io/mission-content/data/outro.json',
    music:   'https://mission-mischief.github.io/mission-music/data/music.json',
  };

  const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

  // ── Fetch + cache helpers ──────────────────────────────────────────────────

  async function _fetchJSON(key, url) {
    const cached = Storage.getCached(key, CACHE_TTL);
    if (cached) return cached;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
    const data = await res.json();
    const rows = Array.isArray(data) ? data : (data.data || []);
    Storage.setCache(key, rows);
    return rows;
  }

  async function _fetchMusic() {
    const cached = Storage.getCached('music', CACHE_TTL);
    if (cached) return cached;
    const res = await fetch(URLS.music);
    if (!res.ok) return [];
    const data = await res.json();
    const tracks = Array.isArray(data) ? data : (data.tracks || data.data || []);
    Storage.setCache('music', tracks);
    return tracks;
  }



  // ── Karaoke mission builder ────────────────────────────────────────────────

  function _buildKaraokeMission(track) {
    return {
      'mission-id': `karaoke-${track.id || track.title?.replace(/\s+/g, '-').toLowerCase()}`,
      theme:    'music',
      type:     'karaoke',
      subtype:  '',
      title:    `🎤 Karaoke: ${track.title}`,
      points:   '5',
      proof_type: 'video',
      requires_open: 'TRUE',
      directions: `You have been selected for karaoke. Accept to start recording. No rehearsal. No pause. Perform your clip.`,
      hashtag:  '',
      items_needed: '',
      _track:   track, // full track object for karaoke.js
    };
  }

  // ── Shuffle ────────────────────────────────────────────────────────────────

  function _shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // ── Filter missions by location type ──────────────────────────────────────

  function _matchesLocation(row, location) {
    const t = row.type;
    const st = row.subtype;
    if (t === 'anywhere') return true;
    if (t === 'home') return false; // home missions excluded from location bundles
    if (!location) return false;
    const src = location._sourceType || '';
    // Direct subtype match
    if (st && src.includes(st)) return true;
    // Type-level match
    if (t === 'food' && ['food', 'coffee'].includes(src)) return true;
    if (t === 'retail' && ['retail', 'brands', 'dollar_tree', 'tractor_supply', 'cracker_barrel'].includes(src)) return true;
    if (t === 'goodwill' && src === 'goodwill') return true;
    if (t === 'library' && src === 'libraries') return true;
    if (t === 'coffee' && src === 'coffee') return true;
    if (t === 'pet' && src === 'pet') return true;
    if (t === 'nursery' && src === 'nurseries') return true;
    if (t === 'city_events' && ['events', 'ymca_events', 'library_events'].includes(src)) return true;
    return false;
  }

  // ── Build bundle ───────────────────────────────────────────────────────────

  async function build(location) {
    const [allMissions, introMissions, outroMissions, musicTracks] = await Promise.all([
      _fetchJSON('missions_json', URLS.missions),
      _fetchJSON('intro_json',    URLS.intro),
      _fetchJSON('outro_json',    URLS.outro),
      _fetchMusic(),
    ]);

    const completed = Storage.getUser().completedMissions || [];

    // Slot 1 — random intro mission
    const slot1 = _pick(_shuffle(introMissions));

    // Slot 10 — random outro mission (care or shelter)
    const slot10 = _pick(_shuffle(outroMissions));

    // Karaoke slots — pick 2 tracks with LRC files
    const tracksWithLRC = musicTracks.filter(t => t.lrc_file);
    const karaokeSlots = _shuffle(tracksWithLRC)
      .slice(0, 2)
      .map(_buildKaraokeMission);

    // Middle pool — anywhere + location-specific, filtered by bag
    const eligible = allMissions.filter(row => {
      if (!_matchesLocation(row, location)) return false;
      if (!Bag.canPlay(row.items_needed)) return false;
      if (completed.includes(row['mission-id'])) return false;
      return true;
    });

    // Need 6 non-karaoke missions for slots 2-9 (8 total - 2 karaoke)
    const picked = _shuffle(eligible).slice(0, 6);

    // If we don't have enough, backfill with anywhere missions ignoring bag filter
    if (picked.length < 6) {
      const fallback = allMissions.filter(row =>
        row.type === 'anywhere' && !picked.includes(row) && !completed.includes(row['mission-id'])
      );
      picked.push(..._shuffle(fallback).slice(0, 6 - picked.length));
    }

    // Assemble slots 2-9: shuffle karaoke into the 8 middle slots
    const middle = _shuffle([...picked, ...karaokeSlots]);

    return [slot1, ...middle, slot10];
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  return { build };

})();

window.BundleBuilder = BundleBuilder;
