/**
 * Mission Mischief — Karaoke
 * Fetches an LRC file, picks a clip (min 10s, ends at next line boundary),
 * shows a Mayhem-clock 3-2-1 countdown, then plays audio + scrolling lyrics
 * while recording. Stops recording when clip ends.
 *
 * Depends on: nothing (standalone)
 */

const Karaoke = (() => {

  const LRC_BASE = 'https://mission-mischief.github.io/mission-music/lrc/';

  // ── LRC parser ─────────────────────────────────────────────────────────────
  // Returns [{ time: seconds, text: string }] sorted by time

  function _parseLRC(text) {
    const lines = [];
    const re = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const secs = parseInt(m[1]) * 60 + parseInt(m[2]) + parseInt(m[3]) / 1000;
      const lyric = m[4].trim();
      if (lyric) lines.push({ time: secs, text: lyric });
    }
    return lines.sort((a, b) => a.time - b.time);
  }

  // ── Pick a clip ────────────────────────────────────────────────────────────
  // Min 10 seconds. Starts at a random line. Ends at the next line boundary
  // after the 10s minimum is met.

  function _pickClip(lines) {
    if (lines.length < 2) return null;

    // Candidate start lines (not the last 2)
    const candidates = lines.slice(0, lines.length - 2);
    if (!candidates.length) return null;

    const startLine = candidates[Math.floor(Math.random() * candidates.length)];
    const startIdx  = lines.indexOf(startLine);
    const minEnd    = startLine.time + 10;

    // Find first line that starts after minEnd
    let endIdx = startIdx + 1;
    while (endIdx < lines.length - 1 && lines[endIdx].time < minEnd) {
      endIdx++;
    }

    const clip = lines.slice(startIdx, endIdx + 1);
    const duration = lines[endIdx].time - startLine.time;

    return { clip, startTime: startLine.time, endTime: lines[endIdx].time, duration };
  }

  // ── Fetch LRC ──────────────────────────────────────────────────────────────

  async function _fetchLRC(lrcFile) {
    const url = LRC_BASE + lrcFile;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`LRC fetch failed: ${res.status}`);
    return _parseLRC(await res.text());
  }

  // ── Countdown overlay ──────────────────────────────────────────────────────
  // Returns a promise that resolves after 3-2-1

  function _countdown(overlayEl) {
    return new Promise(resolve => {
      const counts = ['3', '2', '1', '🎤'];
      let i = 0;
      overlayEl.innerHTML = `<div class="kc-number">${counts[0]}</div>`;
      overlayEl.classList.add('active');

      const tick = setInterval(() => {
        i++;
        if (i >= counts.length) {
          clearInterval(tick);
          overlayEl.classList.remove('active');
          resolve();
          return;
        }
        const el = overlayEl.querySelector('.kc-number');
        el.classList.remove('pop');
        void el.offsetWidth; // reflow
        el.textContent = counts[i];
        el.classList.add('pop');
      }, 900);
    });
  }

  // ── Lyric scroller ────────────────────────────────────────────────────────
  // Highlights current line based on elapsed time since clip start

  function _startLyricScroll(lyricsEl, clip, startTime, onEnd) {
    const start = performance.now();
    let lineIdx = 0;
    let rafId;

    function render() {
      const elapsed = (performance.now() - start) / 1000;
      const absTime = startTime + elapsed;

      // Advance line index
      while (lineIdx < clip.length - 1 && clip[lineIdx + 1].time <= absTime) {
        lineIdx++;
      }

      // Re-render lines
      lyricsEl.innerHTML = clip.map((line, i) => `
        <div class="kl-line${i === lineIdx ? ' active' : i < lineIdx ? ' past' : ''}">
          ${line.text}
        </div>
      `).join('');

      // Scroll active line into view
      const activeLine = lyricsEl.querySelector('.kl-line.active');
      if (activeLine) activeLine.scrollIntoView({ block: 'center', behavior: 'smooth' });

      if (elapsed < clip[clip.length - 1].time - startTime + 1) {
        rafId = requestAnimationFrame(render);
      } else {
        if (typeof onEnd === 'function') onEnd();
      }
    }

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }

  // ── Recording ─────────────────────────────────────────────────────────────

  async function _startRecording(videoEl) {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    videoEl.srcObject = stream;
    videoEl.muted = true;
    await videoEl.play();

    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
    recorder.start();

    return {
      stop: () => new Promise(resolve => {
        recorder.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          resolve(new Blob(chunks, { type: 'video/webm' }));
        };
        recorder.stop();
      }),
    };
  }

  // ── YouTube audio via iframe ───────────────────────────────────────────────
  // Plays from startTime. Returns a stop function.

  function _playYouTube(iframeEl, youtubeUrl, startTime) {
    const videoId = _extractYTId(youtubeUrl);
    if (!videoId) return () => {};
    iframeEl.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&start=${Math.floor(startTime)}&controls=0&modestbranding=1&enablejsapi=1`;
    return () => { iframeEl.src = ''; };
  }

  function _extractYTId(url) {
    const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  // ── Main: run a karaoke mission ────────────────────────────────────────────
  // track: { title, artist, lrc_file, youtube_url }
  // containerEl: the DOM element to render into
  // onComplete(blob): called with the recorded video blob

  async function run(track, containerEl, onComplete) {
    // Fetch + parse LRC
    containerEl.innerHTML = `<div class="kc-loading">Loading lyrics...</div>`;
    let lines;
    try {
      lines = await _fetchLRC(track.lrc_file);
    } catch {
      containerEl.innerHTML = `<div class="kc-error">Couldn't load lyrics. Skipping karaoke.</div>`;
      setTimeout(() => { if (typeof onComplete === 'function') onComplete(null); }, 2000);
      return;
    }

    const clipData = _pickClip(lines);
    if (!clipData) {
      containerEl.innerHTML = `<div class="kc-error">Not enough lyrics for a clip.</div>`;
      setTimeout(() => { if (typeof onComplete === 'function') onComplete(null); }, 2000);
      return;
    }

    // Build UI
    containerEl.innerHTML = `
      <div class="karaoke-wrap">
        <div class="kc-track-info">
          <div class="kc-title">${track.title}</div>
          <div class="kc-artist">${track.artist || ''}</div>
        </div>
        <div class="kc-preview">
          <div class="kc-preview-label">Your clip:</div>
          <div class="kc-preview-lines">
            ${clipData.clip.map(l => `<div class="kc-preview-line">${l.text}</div>`).join('')}
          </div>
          <div class="kc-duration">${Math.round(clipData.duration)}s</div>
        </div>
        <button class="kc-accept-btn" id="kcAcceptBtn">🎤 Accept — Start Recording</button>
        <div class="kc-countdown" id="kcCountdown"></div>
        <video class="kc-video" id="kcVideo" playsinline></video>
        <iframe class="kc-yt" id="kcYT" allow="autoplay" frameborder="0"></iframe>
        <div class="kc-lyrics" id="kcLyrics"></div>
      </div>
    `;

    const acceptBtn   = containerEl.querySelector('#kcAcceptBtn');
    const countdownEl = containerEl.querySelector('#kcCountdown');
    const videoEl     = containerEl.querySelector('#kcVideo');
    const ytEl        = containerEl.querySelector('#kcYT');
    const lyricsEl    = containerEl.querySelector('#kcLyrics');

    acceptBtn.addEventListener('click', async () => {
      acceptBtn.style.display = 'none';

      // Start recording immediately on accept
      let recorder;
      try {
        recorder = await _startRecording(videoEl);
        videoEl.style.display = 'block';
      } catch {
        containerEl.innerHTML = `<div class="kc-error">Camera access denied.</div>`;
        setTimeout(() => { if (typeof onComplete === 'function') onComplete(null); }, 2000);
        return;
      }

      // Show clip preview briefly, then countdown
      containerEl.querySelector('.kc-preview').style.display = 'block';
      await new Promise(r => setTimeout(r, 1500)); // 1.5s to see the clip
      containerEl.querySelector('.kc-preview').style.display = 'none';

      // 3-2-1 countdown
      await _countdown(countdownEl);

      // Start music + lyrics simultaneously
      const stopYT = _playYouTube(ytEl, track.youtube_url, clipData.startTime);
      lyricsEl.style.display = 'block';

      const stopScroll = _startLyricScroll(lyricsEl, clipData.clip, clipData.startTime, async () => {
        // Clip ended — stop everything
        stopYT();
        stopScroll();
        const blob = await recorder.stop();
        videoEl.style.display = 'none';
        lyricsEl.style.display = 'none';
        if (typeof onComplete === 'function') onComplete(blob);
      });
    });
  }

  // ── CSS ────────────────────────────────────────────────────────────────────

  function injectStyles() {
    if (document.getElementById('karaoke-styles')) return;
    const style = document.createElement('style');
    style.id = 'karaoke-styles';
    style.textContent = `
      .karaoke-wrap { padding: 16px 0; }
      .kc-track-info { text-align: center; margin-bottom: 16px; }
      .kc-title  { font-size: 1.1rem; font-weight: 900; color: #fff; }
      .kc-artist { font-size: 0.82rem; color: #555; margin-top: 2px; }

      .kc-preview {
        background: #111;
        border: 1px solid #333;
        border-radius: 10px;
        padding: 14px 16px;
        margin-bottom: 16px;
      }
      .kc-preview-label { font-size: 0.7rem; color: #555; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
      .kc-preview-line  { font-size: 0.9rem; color: #aaa; line-height: 1.7; }
      .kc-duration { font-size: 0.72rem; color: #444; margin-top: 8px; }

      .kc-accept-btn {
        width: 100%;
        padding: 16px;
        background: #04aa6d;
        color: #000;
        border: none;
        border-radius: 10px;
        font-family: 'Poppins', sans-serif;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .kc-accept-btn:active { transform: scale(0.97); }

      .kc-countdown {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.92);
        z-index: 500;
        align-items: center;
        justify-content: center;
      }
      .kc-countdown.active { display: flex; }
      .kc-number {
        font-size: 8rem;
        font-weight: 900;
        color: #04aa6d;
        animation: none;
        font-family: 'Poppins', sans-serif;
      }
      .kc-number.pop { animation: kcPop 0.4s cubic-bezier(0.175,0.885,0.32,1.275); }
      @keyframes kcPop {
        0%   { transform: scale(0.5); opacity: 0; }
        60%  { transform: scale(1.1); opacity: 1; }
        100% { transform: scale(1);   opacity: 1; }
      }

      .kc-video {
        display: none;
        width: 100%;
        border-radius: 10px;
        margin-bottom: 12px;
        transform: scaleX(-1); /* mirror selfie */
      }
      .kc-yt {
        width: 0; height: 0;
        position: absolute;
        pointer-events: none;
      }

      .kc-lyrics {
        display: none;
        max-height: 40vh;
        overflow-y: auto;
        padding: 12px 0;
        scrollbar-width: none;
      }
      .kc-lyrics::-webkit-scrollbar { display: none; }
      .kl-line {
        font-size: 1.1rem;
        font-weight: 600;
        color: #333;
        line-height: 1.8;
        text-align: center;
        transition: color 0.2s, font-size 0.2s;
        padding: 2px 0;
      }
      .kl-line.active {
        color: #04aa6d;
        font-size: 1.3rem;
        font-weight: 900;
      }
      .kl-line.past { color: #2a2a2a; }

      .kc-loading, .kc-error {
        text-align: center;
        padding: 24px;
        font-size: 0.88rem;
        color: #555;
      }
      .kc-error { color: #ff4444; }
    `;
    document.head.appendChild(style);
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  return { run, injectStyles };

})();

window.Karaoke = Karaoke;
