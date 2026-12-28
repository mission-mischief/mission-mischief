/**
 * Mission Mischief — Bag
 * Tracks which items the player has with them.
 * Persists to localStorage. Renders a sticky chip bar.
 * Depends on: nothing (standalone)
 */

const Bag = (() => {

  const KEY = 'mm_bag';

  const ITEMS = [
    { id: 'pen-paper',   label: 'Pen & Paper', emoji: '✏️' },
    { id: 'socks',       label: 'Socks',        emoji: '🧦' },
    { id: 'googly-eyes', label: 'Googly Eyes',  emoji: '👀' },
    { id: 'teddy-bear',  label: 'Teddy Bear',   emoji: '🧸' },
    { id: 'duct-tape',   label: 'Duct Tape',    emoji: '🖤' },
  ];

  // items_needed values that map to each bag item id
  const ITEM_KEYS = {
    'pen-paper':   ['pen', 'paper', 'pen|paper'],
    'socks':       ['socks'],
    'googly-eyes': ['googly-eyes'],
    'teddy-bear':  ['teddy-bear'],
    'duct-tape':   ['duct-tape'],
  };

  // ── State ──────────────────────────────────────────────────────────────────

  function getState() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  }

  function setState(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function hasItem(id) {
    return !!getState()[id];
  }

  function toggle(id) {
    const state = getState();
    state[id] = !state[id];
    setState(state);
    _updateChip(id, state[id]);
    if (typeof Bag.onChange === 'function') Bag.onChange(id, state[id]);
  }

  // ── Mission gating ─────────────────────────────────────────────────────────
  // Returns true if the player has all items required by a mission row
  function canPlay(itemsNeeded) {
    if (!itemsNeeded) return true;
    const state = getState();
    const needed = itemsNeeded.split('|').map(s => s.trim()).filter(Boolean);
    if (!needed.length) return true;
    return needed.every(need => {
      // find which bag item covers this need
      const bagId = Object.keys(ITEM_KEYS).find(id =>
        ITEM_KEYS[id].includes(need)
      );
      return bagId ? !!state[bagId] : true; // unknown items don't block
    });
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const state = getState();

    container.innerHTML = `
      <div class="bag-label">Unlock more missions with</div>
      <div class="bag-chips" id="bagChips">
        ${ITEMS.map(item => _chipHTML(item, !!state[item.id])).join('')}
      </div>
    `;

    container.querySelectorAll('.bag-chip').forEach(chip => {
      chip.addEventListener('click', () => toggle(chip.dataset.id));
    });
  }

  function _chipHTML(item, active) {
    return `
      <button class="bag-chip${active ? ' active' : ''}" data-id="${item.id}"
        aria-pressed="${active}" aria-label="${item.label}">
        <span class="bag-chip-emoji">${item.emoji}</span>
        <span class="bag-chip-label">${item.label}</span>
      </button>
    `;
  }

  function _updateChip(id, active) {
    const chip = document.querySelector(`.bag-chip[data-id="${id}"]`);
    if (!chip) return;
    chip.classList.toggle('active', active);
    chip.setAttribute('aria-pressed', String(active));
  }

  // ── CSS (injected once) ────────────────────────────────────────────────────

  function injectStyles() {
    if (document.getElementById('bag-styles')) return;
    const style = document.createElement('style');
    style.id = 'bag-styles';
    style.textContent = `
      .bag-bar {
        position: sticky;
        top: 0;
        z-index: 100;
        background: #000;
        border-bottom: 1px solid #1a1a1a;
        padding: 10px 16px 12px;
      }
      .bag-label {
        font-size: 0.68rem;
        font-weight: 700;
        color: #444;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 8px;
      }
      .bag-chips {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding-bottom: 2px;
      }
      .bag-chips::-webkit-scrollbar { display: none; }
      .bag-chip {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
        background: #111;
        border: 1px solid #2a2a2a;
        border-radius: 20px;
        padding: 6px 12px;
        font-family: 'Poppins', sans-serif;
        font-size: 0.78rem;
        font-weight: 600;
        color: #555;
        cursor: pointer;
        transition: all 0.15s;
        -webkit-tap-highlight-color: transparent;
      }
      .bag-chip:active { transform: scale(0.95); }
      .bag-chip.active {
        background: rgba(4,170,109,0.12);
        border-color: #04aa6d;
        color: #04aa6d;
      }
      .bag-chip-emoji { font-size: 1rem; line-height: 1; }
    `;
    document.head.appendChild(style);
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  return {
    ITEMS,
    hasItem,
    toggle,
    canPlay,
    render,
    injectStyles,
    onChange: null, // override to react to changes
  };

})();

window.Bag = Bag;
