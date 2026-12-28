/**
 * Mission Mischief — Data Sources
 * Fetches, filters, and caches all endpoint data.
 * Depends on: storage.js (must load first)
 */

const DataSources = {

  // ── Endpoint registry ──────────────────────────────────────────────────────
  ENDPOINTS: {
    // Content — 7 day TTL, no location filter
    content: {
      url:      'https://mission-mischief.github.io/mission-content/data/content.json',
      ttl:      'CONTENT',
      location: false,
    },
    music: {
      url:      'https://mission-mischief.github.io/mission-music/data/music.json',
      ttl:      'CONTENT',
      location: false,
    },

    // Civic — 24hr TTL, haversine filtered
    libraries: {
      url:      'https://mission-mischief.github.io/libraries/data/libraries.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    museums: {
      url:      'https://mission-mischief.github.io/museums/data/museums.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    shelters: {
      url:      'https://mission-mischief.github.io/shelters/data/shelters.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    goodwill: {
      url:      'https://mission-mischief.github.io/goodwill/data/goodwill.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    care: {
      url:      'https://mission-mischief.github.io/care/data/seniors.json',
      ttl:      'LOCATIONS',
      location: true,
    },

    // Brand POIs — 24hr TTL, haversine filtered
    coffee: {
      url:      'https://mission-mischief.github.io/coffee/data/coffee.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    food: {
      url:      'https://mission-mischief.github.io/food/data/food.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    retail: {
      url:      'https://mission-mischief.github.io/retail/data/retail.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    health: {
      url:      'https://mission-mischief.github.io/health/data/health.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    pet: {
      url:      'https://mission-mischief.github.io/pet/data/pet.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    entertainment: {
      url:      'https://mission-mischief.github.io/entertainment/data/entertainment.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    brands: {
      url:      'https://mission-mischief.github.io/brands/data/brands.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    dollar_tree: {
      url:      'https://mission-mischief.github.io/dollar-tree/data/dollar-tree.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    barnes_noble: {
      url:      'https://mission-mischief.github.io/barnes-and-noble/data/barnes-noble.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    nurseries: {
      url:      'https://mission-mischief.github.io/nurseries/data/nurseries.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    salvation_army: {
      url:      'https://mission-mischief.github.io/salvation-army/data/salvation-army.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    tractor_supply: {
      url:      'https://mission-mischief.github.io/tractor-supply/data/tractor-supply.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    cracker_barrel: {
      url:      'https://mission-mischief.github.io/cracker-barrel/data/cracker-barrel.json',
      ttl:      'LOCATIONS',
      location: true,
    },

    // Events — 6hr TTL, haversine filtered, stale dates stripped
    events: {
      url:      'https://mission-mischief.github.io/city-events/data/events.json',
      ttl:      'EVENTS',
      location: true,
      dated:    true,
    },
    ymca_events: {
      url:      'https://mission-mischief.github.io/ymca-events/data/ymcas.json',
      ttl:      'LOCATIONS',
      location: true,
    },
    library_events: {
      url:      'https://mission-mischief.github.io/library-events/data/events.json',
      ttl:      'EVENTS',
      location: true,
      dated:    true,
    },
  },

  // ── Haversine distance (miles) ─────────────────────────────────────────────
  _miles(lat1, lng1, lat2, lng2) {
    const R = 3958.8;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  // ── Filter array to radius ─────────────────────────────────────────────────
  _filterToRadius(items, lat, lng, radiusMiles) {
    return items.filter(item => {
      const iLat = parseFloat(item.lat);
      const iLng = parseFloat(item.lng);
      if (isNaN(iLat) || isNaN(iLng)) return false;
      return this._miles(lat, lng, iLat, iLng) <= radiusMiles;
    });
  },

  // ── Strip past events ──────────────────────────────────────────────────────
  _filterFutureEvents(items) {
    const now = Date.now();
    return items.filter(item => {
      if (!item.startDate && !item.date) return true; // no date = keep
      const d = new Date(item.startDate || item.date).getTime();
      return isNaN(d) || d >= now;
    });
  },

  // ── Fetch one endpoint ─────────────────────────────────────────────────────
  async _fetch(key, { url, ttl, location, dated }, lat, lng, radius) {
    const ttlMs = Storage.TTL[ttl];

    // Cache hit
    if (location) {
      const hit = Storage.getCachedLocations(key, lat, lng, radius);
      if (hit) return { key, data: hit, fromCache: true };
    } else {
      const hit = Storage.getCached(key, ttlMs);
      if (hit) return { key, data: hit, fromCache: true };
    }

    // Fetch
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
    let data = await res.json();

    // Normalise — some endpoints wrap in { data: [...] }
    if (!Array.isArray(data) && Array.isArray(data.data)) data = data.data;

    // Filter
    if (location && lat != null) {
      data = this._filterToRadius(data, lat, lng, radius);
    }
    if (dated) {
      data = this._filterFutureEvents(data);
    }

    // Store
    if (location) {
      Storage.setLocationCache(key, data, lat, lng, radius);
    } else {
      Storage.setCache(key, data);
    }

    return { key, data, fromCache: false };
  },

  // ── Fetch all endpoints in batches ────────────────────────────────────────
  // onProgress(key, index, total) called after each resolves
  async fetchAll(lat, lng, radius, onProgress = null) {
    const keys = Object.keys(this.ENDPOINTS);
    const total = keys.length;
    const results = {};
    const errors = {};

    // Batch size 3 — same as loading screen used
    const BATCH = 3;
    for (let i = 0; i < keys.length; i += BATCH) {
      const batch = keys.slice(i, i + BATCH);
      const settled = await Promise.allSettled(
        batch.map(key => this._fetch(key, this.ENDPOINTS[key], lat, lng, radius))
      );
      settled.forEach((result, j) => {
        const key = batch[j];
        if (result.status === 'fulfilled') {
          results[key] = result.value.data;
        } else {
          errors[key] = result.reason?.message || 'fetch failed';
          results[key] = []; // empty so engine never crashes on missing key
        }
        if (onProgress) onProgress(key, i + j + 1, total);
      });
    }

    return { results, errors };
  },

  // ── Fetch only content endpoints (no location needed) ─────────────────────
  async fetchContent() {
    const contentKeys = Object.keys(this.ENDPOINTS).filter(k => !this.ENDPOINTS[k].location);
    const results = {};
    await Promise.allSettled(
      contentKeys.map(async key => {
        const ep = this.ENDPOINTS[key];
        const ttlMs = Storage.TTL[ep.ttl];
        const hit = Storage.getCached(key, ttlMs);
        if (hit) { results[key] = hit; return; }
        const res = await fetch(ep.url);
        if (!res.ok) { results[key] = []; return; }
        let data = await res.json();
        if (!Array.isArray(data) && Array.isArray(data.data)) data = data.data;
        Storage.setCache(key, data);
        results[key] = data;
      })
    );
    return results;
  },

  // ── Get from cache only (no fetch) ────────────────────────────────────────
  // Used by mission engine to read already-loaded data
  getPool() {
    const user = Storage.getUser();
    const { lat, lng, radius } = user;
    const pool = {};
    for (const [key, ep] of Object.entries(this.ENDPOINTS)) {
      if (ep.location) {
        pool[key] = Storage.getCachedLocations(key, lat, lng, radius) || [];
      } else {
        pool[key] = Storage.getCached(key, Storage.TTL[ep.ttl]) || [];
      }
    }
    return pool;
  },

};

window.DataSources = DataSources;
