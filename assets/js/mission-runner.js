/**
 * Mission Mischief — Mission Runner
 * Drives the 10-slot bundle after a location is selected.
 * Renders locked/unlocked slots, handles accept/complete/skip per slot,
 * delegates karaoke slots to Karaoke.run().
 *
 * Depends on: storage.js, bag.js, bundle-builder.js, karaoke.js
 */

const MissionRunner = (() => {

  let _bundle    = [];   // array of 10 mission rows
  let _location  = null; // selected location object
  let _current   = 0;    // index of active slot (0-based)
  let _container = null; // DOM element to render into

  // ── Start a bundle ─────────────────────────────────────────────────────────

  async function start(location, containerEl) {
    _location  = location;
    _container = containerEl;
    _current   = 0;

    _container.innerHTML = `<div class="mr-loading">Building your missions...</div>`;

    try {
      _bundle = await BundleBuilder.build(location);
    } catch (e) {
      _container.innerHTML = `<div class="mr-error">Couldn't build bundle. Try again.</div>`;
      return;
    }

    _render();
  }

  // ── Render the full slot list ──────────────────────────────────────────────

  function _render() {
    _container.innerHTML = `
      <div class="mr-location-header">
        <div class="mr-loc-emoji">${LocationCards.TYPE_EMOJI[_location._sourceType] || '📍'}</div>
        <div class="mr-loc-info">
          <div class="mr-loc-name">${_location.name}</div>
          <div class="mr-loc-sub">${[_location.address, _location.city].filter(Boolean).join(', ')}</div>
        </div>
      </div>
      <div class="mr-slots" id="mrSlots">
        ${_bundle.map((m, i) => _slotHTML(m, i)).join('')}
      </div>
    `;

    // Attach listeners to active slot
    _attachSlotListeners(_current);
  }

  // ── Single slot HTML ───────────────────────────────────────────────────────

  function _slotHTML(mission, index) {
    const isActive   = index === _current;
    const isComplete = index < _current;
    const isLocked   = index > _current;
    const isLast     = index === 9;
    const isKaraoke  = mission.type === 'karaoke';
    const isCare     = mission.type === 'care';

    let stateClass = isComplete ? 'complete' : isActive ? 'active' : 'locked';
    if (isLast) stateClass += ' care-slot';

    const slotNum = index + 1;
    const label = isLocked
      ? `Mission ${slotNum}`
      : (mission.title || `Mission ${slotNum}`);

    const icon = isComplete ? '✅' : isLocked ? '🔒' : isKaraoke ? '🎤' : isCare ? '💛' : '▶️';
    const pts  = mission.points ? `+${mission.points} pts` : '';

    return `
      <div class="mr-slot ${stateClass}" id="mrSlot${index}" data-index="${index}">
        <div class="mr-slot-header">
          <span class="mr-slot-icon">${icon}</span>
          <span class="mr-slot-num">Mission ${slotNum}</span>
          ${pts && !isLocked ? `<span class="mr-slot-pts">${pts}</span>` : ''}
        </div>
        ${isActive ? `
          <div class="mr-slot-title">${label}</div>
          ${isKaraoke ? `
            <div class="mr-karaoke-container" id="karaokeContainer${index}"></div>
          ` : `
            <div class="mr-slot-directions">${mission.directions || ''}</div>
            <div class="mr-slot-actions" id="slotActions${index}">
              <button class="mr-btn-accept" data-index="${index}">✅ Mission Complete</button>
              <button class="mr-btn-skip"   data-index="${index}">⏭ Skip (−${mission.points || 5} pts)</button>
            </div>
          `}
        ` : isComplete ? `
          <div class="mr-slot-title-done">${label}</div>
        ` : `
          <div class="mr-slot-locked-hint">Complete Mission ${slotNum - 1} to unlock</div>
        `}
      </div>
    `;
  }

  // ── Attach listeners to the active slot ───────────────────────────────────

  function _attachSlotListeners(index) {
    const mission = _bundle[index];
    if (!mission) return;

    if (mission.type === 'karaoke') {
      const karaokeEl = document.getElementById(`karaokeContainer${index}`);
      if (karaokeEl && mission._track) {
        Karaoke.run(mission._track, karaokeEl, (blob) => {
          // blob may be null if camera denied — still advance
          _completeSlot(index, mission.points);
        });
      }
      return;
    }

    const acceptBtn = document.querySelector(`.mr-btn-accept[data-index="${index}"]`);
    const skipBtn   = document.querySelector(`.mr-btn-skip[data-index="${index}"]`);

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => _completeSlot(index, mission.points));
    }
    if (skipBtn) {
      skipBtn.addEventListener('click', () => _skipSlot(index, mission.points));
    }
  }

  // ── Complete a slot ────────────────────────────────────────────────────────

  function _completeSlot(index, points) {
    const mission = _bundle[index];
    const pts = parseInt(points) || 5;
    Storage.completeMission(mission['mission-id'], pts);

    _current = index + 1;

    if (_current >= _bundle.length) {
      _renderComplete();
      return;
    }

    _render();
    // Scroll new active slot into view
    setTimeout(() => {
      const el = document.getElementById(`mrSlot${_current}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  // ── Skip a slot ────────────────────────────────────────────────────────────

  function _skipSlot(index, points) {
    const cost = parseInt(points) || 5;
    Storage.deductPoints(cost);
    Storage.recordSkip(_bundle[index]['mission-id'], 'skip');
    _completeSlot(index, 0); // advance without awarding points
  }

  // ── Bundle complete screen ─────────────────────────────────────────────────

  function _renderComplete() {
    const total = _bundle.reduce((sum, m) => sum + (parseInt(m.points) || 0), 0);
    _container.innerHTML = `
      <div class="mr-complete">
        <div class="mr-complete-icon">🎉</div>
        <div class="mr-complete-title">Bundle Complete!</div>
        <div class="mr-complete-pts">+${total} pts earned</div>
        <button class="mr-btn-new-bundle" id="mrNewBundle">🎲 New Bundle</button>
      </div>
    `;
    document.getElementById('mrNewBundle').addEventListener('click', () => {
      if (typeof MissionRunner.onNewBundle === 'function') MissionRunner.onNewBundle();
    });
  }

  // ── CSS ────────────────────────────────────────────────────────────────────

  function injectStyles() {
    if (document.getElementById('mr-styles')) return;
    const style = document.createElement('style');
    style.id = 'mr-styles';
    style.textContent = `
      .mr-loading, .mr-error {
        text-align: center; padding: 32px; font-size: 0.9rem; color: #555;
      }
      .mr-error { color: #ff4444; }

      .mr-location-header {
        display: flex;
        align-items: center;
        gap: 12px;
        background: #0d0d0d;
        border: 1px solid #222;
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 20px;
      }
      .mr-loc-emoji { font-size: 1.8rem; flex-shrink: 0; }
      .mr-loc-name  { font-size: 1rem; font-weight: 700; color: #fff; }
      .mr-loc-sub   { font-size: 0.78rem; color: #555; margin-top: 2px; }

      .mr-slots { display: flex; flex-direction: column; gap: 10px; }

      .mr-slot {
        border-radius: 12px;
        padding: 14px 16px;
        border: 1px solid #1a1a1a;
        background: #0a0a0a;
        transition: border-color 0.2s;
      }
      .mr-slot.active {
        border-color: #04aa6d;
        background: #0a0a0a;
      }
      .mr-slot.complete {
        border-color: #1a1a1a;
        opacity: 0.5;
      }
      .mr-slot.locked { opacity: 0.4; }
      .mr-slot.care-slot.active { border-color: #ffd700; }

      .mr-slot-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      .mr-slot-icon { font-size: 1rem; }
      .mr-slot-num  { font-size: 0.72rem; font-weight: 700; color: #555; text-transform: uppercase; letter-spacing: 1px; flex: 1; }
      .mr-slot-pts  { font-size: 0.72rem; font-weight: 700; color: #04aa6d; }

      .mr-slot-title {
        font-size: 1rem;
        font-weight: 700;
        color: #fff;
        margin-bottom: 10px;
        line-height: 1.3;
      }
      .mr-slot-title-done { font-size: 0.88rem; color: #444; }
      .mr-slot-locked-hint { font-size: 0.78rem; color: #333; font-style: italic; }

      .mr-slot-directions {
        font-size: 0.88rem;
        color: #aaa;
        line-height: 1.6;
        margin-bottom: 14px;
      }

      .mr-slot-actions { display: flex; flex-direction: column; gap: 8px; }

      .mr-btn-accept, .mr-btn-skip, .mr-btn-new-bundle {
        width: 100%;
        padding: 13px;
        border: none;
        border-radius: 8px;
        font-family: 'Poppins', sans-serif;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s, transform 0.1s;
        -webkit-tap-highlight-color: transparent;
      }
      .mr-btn-accept:active, .mr-btn-skip:active, .mr-btn-new-bundle:active { transform: scale(0.97); }

      .mr-btn-accept { background: #04aa6d; color: #000; }
      .mr-btn-accept:hover { background: #05c47e; }

      .mr-btn-skip {
        background: transparent;
        color: #555;
        border: 1px solid #2a2a2a;
        font-size: 0.82rem;
      }
      .mr-btn-skip:hover { border-color: #555; color: #888; }

      .mr-complete {
        text-align: center;
        padding: 40px 20px;
      }
      .mr-complete-icon  { font-size: 3rem; margin-bottom: 12px; }
      .mr-complete-title { font-size: 1.4rem; font-weight: 900; color: #fff; margin-bottom: 6px; }
      .mr-complete-pts   { font-size: 1rem; color: #04aa6d; font-weight: 700; margin-bottom: 24px; }
      .mr-btn-new-bundle { background: #04aa6d; color: #000; max-width: 300px; margin: 0 auto; }
    `;
    document.head.appendChild(style);
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  return {
    start,
    injectStyles,
    onNewBundle: null, // override to handle "New Bundle" tap
  };

})();

window.MissionRunner = MissionRunner;
