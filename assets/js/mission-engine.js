/**
 * Mission Mischief — Mission Engine
 * Depends on: storage.js, data-sources.js, missions-database.js
 */

const MissionEngine = {

  // ── Care weighting — force a care mission every N cards ──────────────────
  _cardCount: 0,
  CARE_EVERY: 5,

  // ── Content pool (byType structure from content.json) ─────────────────────
  _content: null,

  _getContent() {
    if (this._content) return this._content;
    const raw = Storage.getCached('content', Storage.TTL.CONTENT);
    if (!raw) return null;
    // content.json shape: { byType: { home: { items: [] }, quote: { items: [] }, ... } }
    this._content = raw.byType || raw;
    return this._content;
  },

  // Pull a random item from the content pool by type
  // For goodwill_care, pass locationType ('care' source type) to filter care_ok/hospital_ok
  getContentItem(type, locationType = null) {
    const pool = this._getContent();
    if (!pool) return null;
    const bucket = pool[type];
    if (!bucket) return null;
    let items = bucket.items || bucket;
    if (!items.length) return null;

    // Filter care missions by location subtype
    if (type === 'goodwill_care' && locationType) {
      const isHospital = locationType === 'childrens_hospital';
      items = items.filter(item =>
        isHospital ? item.hospital_ok !== false : item.care_ok !== false
      );
      if (!items.length) items = bucket.items || bucket; // fallback to all
    }

    return items[Math.floor(Math.random() * items.length)];
  },

  // ── Location pool ─────────────────────────────────────────────────────────
  _getLocations(locationTypes) {
    const user = Storage.getUser();
    const { lat, lng, radius } = user;
    const pool = [];
    for (const type of locationTypes) {
      const items = Storage.getCachedLocations(type, lat, lng, radius) || [];
      items.forEach(item => pool.push({ ...item, _sourceType: type }));
    }
    return pool;
  },

  // ── Haversine ─────────────────────────────────────────────────────────────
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

  // ── Pick a random item from array ─────────────────────────────────────────
  _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },

  // ── Build hashtag for a card ──────────────────────────────────────────────
  _hashtag(mission, location, contentItem) {
    const slug = [
      'missionmischief',
      mission.id.toLowerCase(),
      location ? location.name.toLowerCase().replace(/[^a-z0-9]/g, '') : 'home',
      contentItem ? contentItem.id.toLowerCase().replace(/[^a-z0-9]/g, '') : '',
      Date.now().toString(36),
    ].filter(Boolean).join('');
    return `#${slug}`;
  },

  // ── Deal a card ───────────────────────────────────────────────────────────
  // Returns a card object or { error } if nothing can be dealt
  dealCard() {
    const user = Storage.getUser();
    const completed = user.completedMissions || [];
    const radius = user.radius ?? 10;
    const isHome = radius === 0;

    this._cardCount++;
    const forceCare = (this._cardCount % this.CARE_EVERY === 0);

    const eligible = (m) => {
      if (m.type === 'setup') return false;
      if (!m.repeatable && completed.includes(m.id)) return false;
      if (isHome && !m.home_ok) return false;
      return true;
    };

    // Every 5th card — try to force a care mission first
    if (forceCare) {
      const careMissions = MISSIONS.filter(m => m.location_types.includes('care') && eligible(m));
      const shuffled = careMissions.sort(() => Math.random() - 0.5);
      for (const mission of shuffled) {
        const card = this._buildCard(mission, user);
        if (card) return card;
      }
      // No care locations available — fall through to normal deal
    }

    let pool = MISSIONS.filter(eligible);

    if (!pool.length) {
      pool = MISSIONS.filter(m => m.type !== 'setup' && m.repeatable);
    }

    if (!pool.length) return { error: 'no_missions' };

    pool = pool.slice().sort(() => Math.random() - 0.5);

    for (const mission of pool) {
      const card = this._buildCard(mission, user);
      if (card) return card;
    }

    return { error: 'no_locations' };
  },

  // ── Build one card from a template ───────────────────────────────────────
  _buildCard(mission, user) {
    const { lat, lng } = user;
    let location = null;
    let contentItem = null;

    // Content-pool missions: pull random item
    const isContentType = ['quote', 'tvquote', 'home', 'tiktok', 'goodwill_care'].includes(mission.type);
    if (isContentType) {
      // For goodwill_care we need the location first to know care vs hospital
      // handled below after location is picked
      if (mission.type !== 'goodwill_care') {
        const item = this.getContentItem(mission.type);
        if (!item) return null;
        contentItem = item;
      }
    }

    // For goodwill_care: pick location first, then filter content by care_ok/hospital_ok
    if (mission.location_types.length) {
      let locations = this._getLocations(mission.location_types);
      if (!locations.length) return null;

      const sample = locations.sort(() => Math.random() - 0.5).slice(0, 20);
      location = sample.reduce((best, loc) => {
        const d = this._miles(lat, lng, parseFloat(loc.lat), parseFloat(loc.lng));
        return (!best || d < best._distance) ? { ...loc, _distance: d } : best;
      }, null);

      // Now pull goodwill_care content filtered by location subtype
      if (mission.type === 'goodwill_care') {
        const item = this.getContentItem('goodwill_care', location._sourceType);
        if (!item) return null;
        contentItem = item;
      }
    }

    // Build directions — inject location name if available
    let directions = mission.directions;
    if (location) {
      directions = directions.replace('{location}', location.name);
    }

    // Build hashtag
    const hashtag = this._hashtag(mission, location, contentItem);

    return {
      missionId:   mission.id,
      type:        mission.type,
      points:      mission.points,
      title:       mission.title,
      directions,
      proofType:   mission.proof_type,
      hashtag,
      location:    location ? {
        name:     location.name,
        address:  location.address || '',
        city:     location.city || '',
        state:    location.state || '',
        lat:      parseFloat(location.lat),
        lng:      parseFloat(location.lng),
        website:  location.website || null,
        distance: location._distance ? location._distance.toFixed(1) : null,
        type:     location._sourceType,
      } : null,
      contentItem: contentItem ? {
        id:        contentItem.id,
        content:   contentItem.content,
        action:    contentItem.action,
        source:    contentItem.source,
        character: contentItem.character || null,
        notes:     contentItem.notes || null,
      } : null,
      dealtAt: new Date().toISOString(),
    };
  },

  // ── Get skip missions ─────────────────────────────────────────────────────
  getSkipMissions() {
    return MISSIONS.filter(m => m.type === 'skip');
  },

};

window.MissionEngine = MissionEngine;
