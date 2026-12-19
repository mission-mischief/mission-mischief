/**
 * Mission Mischief — Storage
 * localStorage only. No AWS, no sync, no license keys.
 * AWS multiplayer layer bolts on later without touching this file.
 */

const Storage = {

  // ── Keys ────────────────────────────────────────────────────────────────────
  KEYS: {
    USER:  'mm_user',
    CACHE: 'mm_cache',
    DEBT:  'mm_debt',
  },

  // ── Defaults ────────────────────────────────────────────────────────────────
  defaultUser: {
    // Identity
    userName:   '',
    // Location (set on onboarding, updated on each session)
    lat:        null,
    lng:        null,
    city:       '',
    state:      '',
    // Preferences
    radius:     10,       // miles — 0 | 10 | 25 | 50 | 100
    bmcUrl:     '',       // optional Buy Me a Coffee URL
    // Game state
    points:     0,
    completedMissions: [],  // array of mission IDs
    skipHistory: [],        // [{ missionId, skipType, timestamp }]
    // Flags
    fafoCompleted:            false,
    homeWarningAcknowledged:  false,
    pwaInstalled:             false,
    // Meta
    joinDate: null,
  },

  // ── User ────────────────────────────────────────────────────────────────────
  getUser() {
    const raw = localStorage.getItem(this.KEYS.USER);
    return raw ? { ...this.defaultUser, ...JSON.parse(raw) } : { ...this.defaultUser };
  },

  saveUser(data) {
    localStorage.setItem(this.KEYS.USER, JSON.stringify(data));
  },

  updateUser(patch) {
    this.saveUser({ ...this.getUser(), ...patch });
  },

  userExists() {
    const u = this.getUser();
    return !!(u.userName && u.lat);
  },

  // ── Onboarding ──────────────────────────────────────────────────────────────
  initUser({ userName, lat, lng, city, state, radius = 10, bmcUrl = '' }) {
    const user = {
      ...this.defaultUser,
      userName, lat, lng, city, state, radius, bmcUrl,
      joinDate: new Date().toISOString(),
    };
    this.saveUser(user);
    return user;
  },

  // ── Location ────────────────────────────────────────────────────────────────
  updateLocation(lat, lng, city, state) {
    this.updateUser({ lat, lng, city, state });
  },

  setRadius(miles) {
    this.updateUser({ radius: miles });
  },

  // ── Points ──────────────────────────────────────────────────────────────────
  addPoints(n) {
    const user = this.getUser();
    user.points = Math.max(0, (user.points || 0) + n);
    this.saveUser(user);
    return user.points;
  },

  deductPoints(n) {
    return this.addPoints(-n);
  },

  getPoints() {
    return this.getUser().points || 0;
  },

  // ── Missions ────────────────────────────────────────────────────────────────
  completeMission(missionId, points = 5) {
    const user = this.getUser();
    if (!user.completedMissions.includes(missionId)) {
      user.completedMissions.push(missionId);
    }
    user.points = Math.max(0, (user.points || 0) + points);
    this.saveUser(user);
    return user.points;
  },

  isMissionCompleted(missionId) {
    return this.getUser().completedMissions.includes(missionId);
  },

  // ── Skip / Debt ──────────────────────────────────────────────────────────────
  // Debt is stored separately so it survives a user patch without collision
  getDebt() {
    const raw = localStorage.getItem(this.KEYS.DEBT);
    return raw ? JSON.parse(raw) : [];
  },

  addDebt(missionId, skipType) {
    const debt = this.getDebt();
    debt.push({ missionId, skipType, timestamp: new Date().toISOString(), cleared: false });
    localStorage.setItem(this.KEYS.DEBT, JSON.stringify(debt));
  },

  clearDebt(missionId) {
    const debt = this.getDebt().map(d =>
      d.missionId === missionId ? { ...d, cleared: true } : d
    );
    localStorage.setItem(this.KEYS.DEBT, JSON.stringify(debt));
  },

  hasActiveDebt() {
    return this.getDebt().some(d => !d.cleared);
  },

  // ── Skip history (for Rap Sheet) ────────────────────────────────────────────
  recordSkip(missionId, skipType) {
    const user = this.getUser();
    user.skipHistory = user.skipHistory || [];
    user.skipHistory.push({ missionId, skipType, timestamp: new Date().toISOString() });
    this.saveUser(user);
  },

  // ── Flags ───────────────────────────────────────────────────────────────────
  completeFAFO() {
    this.updateUser({ fafoCompleted: true });
  },

  isFAFOCompleted() {
    return this.getUser().fafoCompleted === true;
  },

  acknowledgeHomeWarning() {
    this.updateUser({ homeWarningAcknowledged: true });
  },

  isHomeWarningAcknowledged() {
    return this.getUser().homeWarningAcknowledged === true;
  },

  setPWAInstalled() {
    this.updateUser({ pwaInstalled: true });
  },

  // ── Cache TTLs ───────────────────────────────────────────────────────────────
  TTL: {
    CONTENT:   7 * 24 * 60 * 60 * 1000,  // 7 days  — mission-content, music, laws
    LOCATIONS: 24 * 60 * 60 * 1000,      // 24 hrs  — all POI/civic/brand endpoints
    EVENTS:    6  * 60 * 60 * 1000,      // 6 hrs   — city-events (dated records)
  },

  // ── Data Cache ───────────────────────────────────────────────────────────────
  // key = endpoint name e.g. 'libraries', 'content'
  // ttl = ms, defaults to LOCATIONS TTL
  getCached(key, ttl = null) {
    const raw = localStorage.getItem(`${this.KEYS.CACHE}_${key}`);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    const age = Date.now() - new Date(entry.fetchedAt).getTime();
    const limit = ttl ?? this.TTL.LOCATIONS;
    if (age > limit) return null;
    return entry.data;
  },

  setCache(key, data, meta = {}) {
    localStorage.setItem(`${this.KEYS.CACHE}_${key}`, JSON.stringify({
      data,
      fetchedAt: new Date().toISOString(),
      ...meta,
    }));
  },

  // Location cache — also validates that lat/lng/radius still match.
  // If player moves or changes radius, old cache is treated as a miss.
  getCachedLocations(key, lat, lng, radius) {
    const raw = localStorage.getItem(`${this.KEYS.CACHE}_${key}`);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    const age = Date.now() - new Date(entry.fetchedAt).getTime();
    if (age > this.TTL.LOCATIONS) return null;
    if (entry.lat !== lat || entry.lng !== lng || entry.radius !== radius) return null;
    return entry.data;
  },

  setLocationCache(key, data, lat, lng, radius) {
    this.setCache(key, data, { lat, lng, radius });
  },

  clearCache(key) {
    if (key) {
      localStorage.removeItem(`${this.KEYS.CACHE}_${key}`);
    } else {
      Object.keys(localStorage)
        .filter(k => k.startsWith(this.KEYS.CACHE))
        .forEach(k => localStorage.removeItem(k));
    }
  },

  // ── Nuke ────────────────────────────────────────────────────────────────────
  clearAll() {
    Object.values(this.KEYS).forEach(k => localStorage.removeItem(k));
    Object.keys(localStorage)
      .filter(k => k.startsWith(this.KEYS.CACHE))
      .forEach(k => localStorage.removeItem(k));
  },

};

window.Storage = Storage;
