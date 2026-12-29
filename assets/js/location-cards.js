/**
 * Mission Mischief — Location Cards
 * Picks 5 location cards from cached DataSources pool.
 * Civic locations (library, museum, shelter, care, events) shown first.
 * Retail/brand fills remaining slots.
 * "I Moved" re-runs geolocation and re-fetches nearby data.
 * Depends on: storage.js, data-sources.js
 */

const LocationCards = (() => {

  // Civic types shown preferentially (shelters/care excluded — outro only)
  const CIVIC = ['libraries', 'museums', 'events', 'ymca_events', 'library_events'];

  // Retail fallback types
  const RETAIL = ['coffee', 'food', 'goodwill', 'retail', 'pet', 'entertainment',
                  'brands', 'dollar_tree', 'barnes_noble', 'nurseries',
                  'salvation_army', 'tractor_supply', 'cracker_barrel'];

  // Emoji per source type
  const TYPE_EMOJI = {
    libraries: '📚', museums: '🏛️', shelters: '🏠', care: '💛',
    events: '🎉', ymca_events: '🏊', library_events: '📖',
    coffee: '☕', food: '🍽️', goodwill: '♻️', retail: '🛍️',
    pet: '🐾', entertainment: '🎭', brands: '🏪', dollar_tree: '💚',
    barnes_noble: '📗', nurseries: '🌱', salvation_army: '🔔',
    tractor_supply: '🚜', cracker_barrel: '🪑',
  };

  const TYPE_LABEL = {
    libraries: 'Library', museums: 'Museum', shelters: 'Shelter', care: 'Care Center',
    events: 'City Event', ymca_events: 'YMCA', library_events: 'Library Event',
    coffee: 'Coffee', food: 'Restaurant', goodwill: 'Goodwill', retail: 'Retail',
    pet: 'Pet Store', entertainment: 'Entertainment', brands: 'Store',
    dollar_tree: 'Dollar Tree', barnes_noble: 'Barnes & Noble', nurseries: 'Nursery',
    salvation_army: 'Salvation Army', tractor_supply: 'Tractor Supply',
    cracker_barrel: 'Cracker Barrel',
  };

  // ── Haversine ──────────────────────────────────────────────────────────────

  function _miles(lat1, lng1, lat2, lng2) {
    const R = 3958.8;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ── Pull candidates from one source type ──────────────────────────────────

  function _candidates(sourceType, lat, lng, radius) {
    const items = Storage.getCachedLocations(sourceType, lat, lng, radius) || [];
    return items.map(item => ({
      ...item,
      _sourceType: sourceType,
      _distance: _miles(lat, lng, parseFloat(item.lat), parseFloat(item.lng)),
    })).filter(i => !isNaN(i._distance));
  }

  // ── Pick 5 cards: 1 per type, civic-first, retail fallback ──────────────────

  function pick(count = 5) {
    const user = Storage.getUser();
    const { lat, lng, radius } = user;
    if (!lat || !lng) return [];

    const usedTypes = new Set();
    const usedKeys  = new Set();
    const cards = [];

    function addOne(sourceTypes) {
      // Try each type in order, take the closest unused entry per type
      for (const type of sourceTypes) {
        if (cards.length >= count) return;
        if (usedTypes.has(type)) continue;
        const pool = _candidates(type, lat, lng, radius)
          .sort((a, b) => a._distance - b._distance);
        for (const item of pool) {
          const key = `${type}:${item.name}:${item.address || ''}`;
          if (usedKeys.has(key)) continue;
          usedKeys.add(key);
          usedTypes.add(type);
          cards.push(item);
          break;
        }
      }
    }

    // Fill civic slots first, then retail, loop until we have count or run dry
    let prev = -1;
    while (cards.length < count && cards.length !== prev) {
      prev = cards.length;
      addOne(CIVIC);
      addOne(RETAIL);
    }

    return cards;
  }

  // ── "I Moved" — re-run geolocation then re-fetch ──────────────────────────

  function iMoved(onStart, onDone, onError) {
    if (typeof onStart === 'function') onStart();

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        // Reverse geocode
        let city = '', state = '';
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          const data = await res.json();
          const addr = data.address || {};
          city  = addr.city || addr.town || addr.village || addr.county || '';
          state = addr.state || '';
        } catch { /* keep empty */ }

        // Update stored location
        Storage.updateLocation(lat, lng, city, state);

        // Clear location caches so fetchAll re-fetches with new coords
        const locationKeys = Object.keys(DataSources.ENDPOINTS)
          .filter(k => DataSources.ENDPOINTS[k].location);
        locationKeys.forEach(k => Storage.clearCache(k));

        // Re-fetch
        const user = Storage.getUser();
        await DataSources.fetchAll(lat, lng, user.radius ?? 10);

        if (typeof onDone === 'function') onDone(pick());
      },
      () => {
        if (typeof onError === 'function') onError();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  // ── Card HTML ──────────────────────────────────────────────────────────────

  function cardHTML(loc, index) {
    const emoji = TYPE_EMOJI[loc._sourceType] || '📍';
    const typeLabel = TYPE_LABEL[loc._sourceType] || 'Location';
    const dist = loc._distance != null ? `${loc._distance.toFixed(1)} mi` : '';
    const isCivic = CIVIC.includes(loc._sourceType);
    const address = [loc.address, loc.city, loc.state].filter(Boolean).join(', ');

    return `
      <div class="loc-card${isCivic ? ' civic' : ''}" data-index="${index}">
        <div class="loc-card-type">${emoji} ${typeLabel}${isCivic ? ' <span class="civic-badge">Free</span>' : ''}</div>
        <div class="loc-card-name">${loc.name || 'Unknown'}</div>
        ${address ? `<div class="loc-card-address">${address}</div>` : ''}
        ${dist ? `<div class="loc-card-dist">${dist} away</div>` : ''}
        <button class="loc-card-btn" data-index="${index}">Pick This →</button>
      </div>
    `;
  }

  function injectStyles() {
    if (document.getElementById('loc-card-styles')) return;
    const style = document.createElement('style');
    style.id = 'loc-card-styles';
    style.textContent = `
      .loc-cards-wrap { display: flex; flex-direction: column; gap: 12px; }

      .loc-card {
        background: #0d0d0d;
        border: 1px solid #222;
        border-radius: 14px;
        padding: 16px;
        transition: border-color 0.15s;
      }
      .loc-card.civic { border-color: rgba(4,170,109,0.3); }
      .loc-card-type {
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #555;
        margin-bottom: 6px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .civic-badge {
        background: rgba(4,170,109,0.15);
        color: #04aa6d;
        border-radius: 4px;
        padding: 1px 6px;
        font-size: 0.65rem;
        letter-spacing: 0.5px;
      }
      .loc-card-name {
        font-size: 1rem;
        font-weight: 700;
        color: #fff;
        margin-bottom: 4px;
        line-height: 1.3;
      }
      .loc-card-address {
        font-size: 0.78rem;
        color: #555;
        margin-bottom: 6px;
        line-height: 1.4;
      }
      .loc-card-dist {
        display: inline-block;
        background: rgba(4,170,109,0.08);
        border: 1px solid rgba(4,170,109,0.2);
        border-radius: 6px;
        padding: 2px 8px;
        font-size: 0.72rem;
        font-weight: 700;
        color: #04aa6d;
        margin-bottom: 14px;
      }
      .loc-card-btn {
        width: 100%;
        padding: 12px;
        background: #04aa6d;
        color: #000;
        border: none;
        border-radius: 8px;
        font-family: 'Poppins', sans-serif;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s, transform 0.1s;
        -webkit-tap-highlight-color: transparent;
      }
      .loc-card-btn:hover  { background: #05c47e; }
      .loc-card-btn:active { transform: scale(0.97); }

      .i-moved-btn {
        width: 100%;
        padding: 13px;
        background: transparent;
        color: #555;
        border: 1px solid #2a2a2a;
        border-radius: 10px;
        font-family: 'Poppins', sans-serif;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.15s, color 0.15s;
        -webkit-tap-highlight-color: transparent;
        margin-top: 4px;
      }
      .i-moved-btn:hover { border-color: #555; color: #aaa; }
    `;
    document.head.appendChild(style);
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  return {
    pick,
    iMoved,
    cardHTML,
    injectStyles,
    TYPE_EMOJI,
    TYPE_LABEL,
    CIVIC,
  };

})();

window.LocationCards = LocationCards;
