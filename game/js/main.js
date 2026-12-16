// Twin Worlds Atlas — game shell: screens, modes, scoring, input.
// 96 scenes · 672 differences · 4 modes (Campaign, Blitz, Zen, Daily Mirror).

import { CATALOGUE, REGIONS, TOTAL_SCENES, TOTAL_DIFFERENCES, difficultyLabel } from './themes.js';
import { generateScene, drawPanel, PANEL_W, PANEL_H } from './scenes.js';
import { PROP_KINDS } from './shapes.js';
import { sfx, startMusic, setMuted, isMuted } from './audio.js';
import { loadProgress, saveProgress, starsFor, AWARDS, checkAwards } from './progress.js';
import { seedFromString, clamp } from './rng.js';

const $ = (id) => document.getElementById(id);
const MODES = [
  { id: 'campaign', icon: '🗺️', name: 'Campaign Atlas', colour: '#e4572e',
    desc: 'Work through all 96 scenes region by region. Three hearts, three hints, stars for clean clears.',
    meta: '96 scenes · 672 differences' },
  { id: 'blitz', icon: '⏱️', name: 'Blitz Chain', colour: '#6c4ab6',
    desc: 'Ninety seconds on the clock. Clear a scene to bank +25s and chain into the next. How far can you get?',
    meta: '90s + 25s per clear · endless chain' },
  { id: 'zen', icon: '🧘', name: 'Zen Garden', colour: '#2a9d8f',
    desc: 'No hearts, no timer, unlimited hints. Pure looking, at whatever pace the picture asks for.',
    meta: 'No fail state · unlimited hints' },
  { id: 'daily', icon: '📅', name: 'Daily Mirror', colour: '#f2b705',
    desc: 'One scene a day, seeded by the date — the same tampered world for everyone, everywhere.',
    meta: 'New scene every midnight' },
];

const progress = loadProgress();
const state = {
  screen: 'menu',
  mode: 'campaign',
  sceneDesc: null,
  built: null,
  score: 0, streak: 0, bestStreakRun: 0,
  lives: 3, hintsLeft: 3, hintsUsed: 0, misses: 0,
  startedAt: 0, elapsedBeforePause: 0, paused: false,
  blitzLeft: 0, blitzCleared: 0, blitzChain: [],
  hint: null, missMark: null,
  lens: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  over: false,
};

/* ------------------------------------------------------------ screens */

function showScreen(name) {
  state.screen = name;
  for (const s of ['menu', 'map', 'play', 'awards']) {
    $(`screen-${s}`).hidden = s !== name;
  }
  $('hud').hidden = name !== 'play';
  if (name === 'map') renderMap();
  if (name === 'awards') renderAwards();
  if (name === 'menu') renderMenuStats();
}

function renderMenuStats() {
  const cleared = Object.keys(progress.scenes).length;
  $('catalog-strip').innerHTML = [
    [TOTAL_SCENES, 'scenes'], [TOTAL_DIFFERENCES, 'differences'],
    [REGIONS.length, 'regions'], [PROP_KINDS.length, 'prop kinds'],
    [`${cleared}/${TOTAL_SCENES}`, 'cleared'],
  ].map(([n, label]) => `<div class="stat"><b>${n}</b><span>${label}</span></div>`).join('');
}

function renderModeGrid() {
  $('mode-grid').innerHTML = MODES.map((m) => `
    <button class="mode-card" data-mode="${m.id}" style="--mc:${m.colour}" type="button">
      <div class="mc-icon">${m.icon}</div>
      <h3>${m.name}</h3>
      <p>${m.desc}</p>
      <div class="mc-meta">${m.meta}</div>
    </button>`).join('');
  $('theme-ribbon').innerHTML = REGIONS.map((r) =>
    `<span class="theme-chip" style="background:${r.palette[0]}">${r.icon} ${r.name}</span>`).join('');
  document.querySelectorAll('.mode-card').forEach((el) =>
    el.addEventListener('click', () => startMode(el.dataset.mode)));
}

function renderMap() {
  const cleared = Object.keys(progress.scenes).length;
  $('map-progress').textContent =
    `${cleared} of ${TOTAL_SCENES} scenes cleared · ${progress.stats.differencesFound} of ${TOTAL_DIFFERENCES} differences found`;
  $('map-regions').innerHTML = REGIONS.map((region) => {
    const scenes = CATALOGUE.filter((s) => s.region.id === region.id);
    const done = scenes.filter((s) => progress.scenes[s.id]).length;
    return `<div class="region">
      <h3><span class="swatch" style="background:${region.palette[0]}"></span>
        ${region.icon} ${region.name} <small>${done}/8 cleared — ${region.blurb}</small></h3>
      <div class="scene-grid">${scenes.map((s) => {
        const rec = progress.scenes[s.id];
        return `<button class="scene-tile ${rec ? 'done' : ''}" data-scene="${s.index}" type="button">
          <div class="num">SCENE ${s.index + 1}</div>
          <div class="name">${s.shortName}</div>
          <div class="meta">${difficultyLabel(s)}</div>
          <div class="stars">${rec ? '★★★'.slice(0, rec.stars) + '☆☆☆'.slice(0, 3 - rec.stars) : '☆☆☆'}</div>
        </button>`;
      }).join('')}</div>
    </div>`;
  }).join('');
  document.querySelectorAll('.scene-tile').forEach((el) =>
    el.addEventListener('click', () => {
      state.mode = 'campaign';
      startScene(CATALOGUE[Number(el.dataset.scene)]);
    }));
}

function renderAwards() {
  const got = AWARDS.filter((a) => progress.awards[a.id]).length;
  $('awards-progress').textContent = `${got} of ${AWARDS.length} awards earned`;
  $('awards-grid').innerHTML = AWARDS.map((a) => `
    <div class="award ${progress.awards[a.id] ? 'got' : ''}">
      <div class="a-icon">${a.icon}</div><h4>${a.name}</h4><p>${a.desc}</p>
    </div>`).join('');
}

/* ------------------------------------------------------------ modes */

function startMode(modeId) {
  startMusic();
  sfx.page();
  state.mode = modeId;
  state.score = 0; state.streak = 0;
  if (modeId === 'campaign') { showScreen('map'); return; }
  if (modeId === 'zen') {
    const next = CATALOGUE.find((s) => !progress.scenes[s.id]) || CATALOGUE[0];
    startScene(next);
    return;
  }
  if (modeId === 'daily') {
    const today = new Date();
    const key = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const desc = CATALOGUE[seedFromString(`daily-${key}`) % TOTAL_SCENES];
    startScene(desc, seedFromString(`mirror-${key}`));
    return;
  }
  if (modeId === 'blitz') {
    state.blitzLeft = 90;
    state.blitzCleared = 0;
    state.blitzChain = [...CATALOGUE].sort(() => 0); // catalogue order, ramping difficulty
    startScene(state.blitzChain[0]);
  }
}

function startScene(sceneDesc, seedOverride = null) {
  state.sceneDesc = sceneDesc;
  state.built = generateScene(sceneDesc, seedOverride);
  state.lives = state.mode === 'zen' ? Infinity : 3;
  state.hintsLeft = state.mode === 'zen' ? Infinity : 3;
  state.hintsUsed = 0;
  state.misses = 0;
  state.streak = 0;
  state.hint = null;
  state.missMark = null;
  state.over = false;
  state.paused = false;
  state.startedAt = performance.now();
  state.elapsedBeforePause = 0;
  state.lens.visible = false;
  $('play-title').textContent =
    `Scene ${sceneDesc.index + 1} — ${sceneDesc.region.name}`;
  $('play-sub').textContent =
    `${sceneDesc.hour.name} · ${sceneDesc.differences} differences hidden among ${state.built.propCount} objects · ${MODES.find((m) => m.id === state.mode).name}`;
  setStatus(`Find all ${sceneDesc.differences} differences. Click either picture.`);
  showScreen('play');
  updateHud();
  draw();
}

/* ------------------------------------------------------------ play */

function remaining() { return state.built.differences.filter((d) => !d.found).length; }
function elapsed() {
  return state.elapsedBeforePause +
    (state.paused || state.over ? 0 : (performance.now() - state.startedAt) / 1000);
}

function updateHud() {
  const total = state.built.differences.length;
  const found = total - remaining();
  $('hud-scene').textContent = `${state.sceneDesc.index + 1} / ${TOTAL_SCENES}`;
  $('hud-left').textContent = remaining();
  $('hud-found').textContent = `${found} / ${total}`;
  $('hud-score').textContent = state.score.toLocaleString('en-US');
  $('hud-streak').textContent = `×${state.streak}`;
  $('hud-lives').textContent = state.lives === Infinity ? '∞' : '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));
  $('pips').innerHTML = state.built.differences
    .map((d) => `<span class="pip ${d.found ? 'found' : ''}"></span>`).join('');
  $('hint-count').textContent = state.hintsLeft === Infinity ? '(∞)' : `(${state.hintsLeft})`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.over;
}

function setStatus(text, cls = '') {
  const el = $('play-status');
  el.textContent = text;
  el.className = cls;
}

function draw() {
  if (!state.built) return;
  const now = performance.now();
  const overlay = {
    markers: true, now,
    hint: state.hint && now < state.hint.until ? state.hint : null,
    lens: state.lens.visible ? state.lens : null,
    miss: state.missMark,
  };
  drawPanel($('panel-a').getContext('2d'), state.sceneDesc, state.built, 'a', overlay);
  drawPanel($('panel-b').getContext('2d'), state.sceneDesc, state.built, 'b', overlay);
}

/** The one judgement call: a click (or lens Enter) at panel coords x,y. */
function judge(x, y) {
  if (state.over || state.paused || state.screen !== 'play') return;
  startMusic();
  const hit = state.built.differences.find(
    (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    hit.found = true;
    hit.foundAt = performance.now();
    state.streak++;
    state.bestStreakRun = Math.max(state.bestStreakRun, state.streak);
    const gained = 100 + state.streak * 25 + (state.mode === 'blitz' ? 40 : 0);
    state.score += gained;
    progress.stats.differencesFound++;
    progress.stats.bestStreak = Math.max(progress.stats.bestStreak, state.streak);
    sfx.found(state.streak);
    if (state.hint && Math.hypot(state.hint.x - hit.x, state.hint.y - hit.y) < 2) state.hint = null;
    setStatus(`${hit.label} — found! +${gained} · ${remaining()} to go.`, 'good');
    if (remaining() === 0) { updateHud(); draw(); return sceneCleared(); }
  } else {
    state.misses++;
    state.streak = 0;
    state.missMark = { x, y, at: performance.now() };
    progress.stats.misses++;
    sfx.miss();
    if (state.lives !== Infinity) {
      state.lives--;
      setStatus(state.lives > 0
        ? `Not a difference. ${state.lives} ${state.lives === 1 ? 'heart' : 'hearts'} left.`
        : 'Not a difference — and that was the last heart.', 'bad');
      if (state.lives <= 0) { updateHud(); draw(); return sceneFailed(); }
    } else {
      setStatus('Not a difference — take your time, Zen has no hearts to lose.', 'bad');
    }
  }
  updateHud();
  draw();
  awardCheck();
}

function useHint() {
  if (state.over || state.hintsLeft <= 0) return;
  const left = state.built.differences.filter((d) => !d.found);
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hint = { x: d.x, y: d.y, r: d.r, until: performance.now() + 2600 };
  if (state.hintsLeft !== Infinity) state.hintsLeft--;
  state.hintsUsed++;
  progress.stats.hintsUsed++;
  state.score = Math.max(0, state.score - 50);
  sfx.hint();
  setStatus('The violet ring circles one lie. −50 points.');
  updateHud();
  draw();
}

function sceneCleared() {
  state.over = true;
  const secs = Math.round(elapsed());
  const timeBonus = state.mode === 'zen' ? 0 : Math.max(0, 300 - secs * 2);
  const heartBonus = state.lives === Infinity ? 0 : state.lives * 150;
  const clearBonus = 250 + timeBonus + heartBonus;
  state.score += clearBonus;
  const stars = starsFor({ misses: state.misses, hints: state.hintsUsed });
  const perfect = state.misses === 0 && state.hintsUsed === 0;

  const id = state.sceneDesc.id;
  const prev = progress.scenes[id];
  if (!prev) progress.stats.scenesCleared++;
  progress.scenes[id] = {
    stars: Math.max(stars, prev?.stars || 0),
    bestScore: Math.max(state.score, prev?.bestScore || 0),
    bestTime: prev ? Math.min(prev.bestTime, secs) : secs,
  };
  if (perfect) progress.stats.perfectScenes++;
  if (progress.stats.fastestClear === null || secs < progress.stats.fastestClear) {
    progress.stats.fastestClear = secs;
  }
  if (state.mode === 'daily') progress.stats.dailyCleared++;
  if (state.mode === 'zen') progress.stats.zenCleared++;
  progress.stats.regionsCleared = REGIONS.filter((r) =>
    CATALOGUE.filter((s) => s.region.id === r.id).every((s) => progress.scenes[s.id])).length;
  progress.stats.totalScore += clearBonus;
  sfx.win();
  updateHud();
  awardCheck();
  saveProgress(progress);

  if (state.mode === 'blitz') {
    state.blitzCleared++;
    state.blitzLeft += 25;
    progress.stats.blitzBest = Math.max(progress.stats.blitzBest, state.blitzCleared);
    saveProgress(progress);
    setStatus(`Cleared in ${secs}s! +25s banked — next scene…`, 'good');
    setTimeout(() => {
      if (state.screen !== 'play') return;
      const next = state.blitzChain[Math.min(state.blitzCleared, TOTAL_SCENES - 1)];
      startScene(next);
    }, 1400);
    return;
  }

  const nextScene = CATALOGUE[state.sceneDesc.index + 1];
  showCard({
    title: perfect ? 'Flawless! ✨' : 'Scene cleared!',
    body: `<div class="big-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p>${state.sceneDesc.name} — every lie exposed.</p>
      <table>
        <tr><td>Time</td><td>${formatTime(secs)}</td></tr>
        <tr><td>Misses / hints</td><td>${state.misses} / ${state.hintsUsed}</td></tr>
        <tr><td>Clear bonus</td><td>+${clearBonus.toLocaleString('en-US')}</td></tr>
        <tr><td>Score</td><td>${state.score.toLocaleString('en-US')}</td></tr>
      </table>`,
    actions: [
      ...(nextScene && state.mode === 'campaign'
        ? [{ label: `Next scene →`, primary: true, fn: () => startScene(nextScene) }] : []),
      { label: 'Replay', fn: () => startScene(state.sceneDesc) },
      { label: 'Atlas map', fn: () => showScreen('map') },
      { label: 'Menu', fn: () => showScreen('menu') },
    ],
  });
}

function sceneFailed() {
  state.over = true;
  sfx.lose();
  if (state.mode === 'blitz') return blitzOver();
  // Reveal the unfound lies so the player learns the scene.
  for (const d of state.built.differences) {
    if (!d.found) { d.found = true; d.foundAt = performance.now(); }
  }
  draw();
  showCard({
    title: 'The twin wins this round',
    body: `<p>Out of hearts in <b>${state.sceneDesc.name}</b>. The gold rings show
      every lie — study them, then take your revenge.</p>`,
    actions: [
      { label: 'Try again', primary: true, fn: () => startScene(state.sceneDesc) },
      { label: 'Atlas map', fn: () => showScreen('map') },
      { label: 'Menu', fn: () => showScreen('menu') },
    ],
  });
}

function blitzOver() {
  progress.stats.blitzBest = Math.max(progress.stats.blitzBest, state.blitzCleared);
  saveProgress(progress);
  awardCheck();
  showCard({
    title: '⏱️ Blitz over!',
    body: `<p>You chained <b>${state.blitzCleared}</b> scene${state.blitzCleared === 1 ? '' : 's'}
      before the clock (or your hearts) ran out.</p>
      <table>
        <tr><td>Scenes cleared</td><td>${state.blitzCleared}</td></tr>
        <tr><td>Best chain ever</td><td>${progress.stats.blitzBest}</td></tr>
        <tr><td>Score</td><td>${state.score.toLocaleString('en-US')}</td></tr>
      </table>`,
    actions: [
      { label: 'Blitz again', primary: true, fn: () => startMode('blitz') },
      { label: 'Menu', fn: () => showScreen('menu') },
    ],
  });
}

/* ------------------------------------------------------------ overlay */

function showCard({ title, body, actions }) {
  $('card-title').textContent = title;
  $('card-body').innerHTML = body;
  $('card-actions').innerHTML = '';
  for (const action of actions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    if (action.primary) btn.className = 'primary';
    btn.addEventListener('click', () => { hideCard(); sfx.click(); action.fn(); });
    $('card-actions').appendChild(btn);
  }
  $('overlay').hidden = false;
}
function hideCard() { $('overlay').hidden = true; }

let toastTimer = null;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
}

function awardCheck() {
  const fresh = checkAwards(progress);
  if (fresh.length) {
    sfx.award();
    toast(`🏆 Award earned: ${fresh.map((a) => a.name).join(' · ')}`);
    saveProgress(progress);
  }
}

function showHelp() {
  showCard({
    title: 'How to play',
    body: `<p>Each scene exists twice: the <b>Original</b> and its tampered <b>Twin</b>.
      Differences hide as things that <b>vanished, appeared, changed colour, moved,
      grew, shrank, flipped</b>, or swapped their symbol.</p>
      <p>Click either picture where you spot a lie. A gold ring marks each find;
      the counter up top shows how many remain. Wrong clicks cost a heart
      (except in Zen). Hints circle one lie for −50 points.</p>
      <p><b>Keyboard:</b> arrow keys move the orange lens, Enter marks,
      H hint, P pause, M mute, Esc menu. Modes: Campaign (96 scenes),
      Blitz (90s chain), Zen (no fail), Daily Mirror (one seeded scene a day).</p>`,
    actions: [{ label: 'Got it', primary: true, fn: () => {} }],
  });
}

/* ------------------------------------------------------------ input */

function panelCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * PANEL_W,
    y: (event.clientY - rect.top) / rect.height * PANEL_H,
  };
}

for (const id of ['panel-a', 'panel-b']) {
  $(id).addEventListener('click', (event) => {
    const { x, y } = panelCoords($(id), event);
    judge(x, y);
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleSound(); return; }
  if (key === 'escape') { hideCard(); if (state.screen === 'play') showScreen('menu'); return; }
  if (state.screen !== 'play' || state.over) return;
  const step = event.shiftKey ? 6 : 22;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    state.lens.visible = true;
    if (key === 'arrowleft') state.lens.x -= step;
    if (key === 'arrowright') state.lens.x += step;
    if (key === 'arrowup') state.lens.y -= step;
    if (key === 'arrowdown') state.lens.y += step;
    state.lens.x = clamp(state.lens.x, 8, PANEL_W - 8);
    state.lens.y = clamp(state.lens.y, 8, PANEL_H - 8);
    draw();
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    state.lens.visible = true;
    judge(state.lens.x, state.lens.y);
  } else if (key === 'h') useHint();
  else if (key === 'p') togglePause();
});

function togglePause() {
  if (state.screen !== 'play' || state.over) return;
  if (state.paused) {
    state.paused = false;
    state.startedAt = performance.now();
    hideCard();
  } else {
    state.paused = true;
    state.elapsedBeforePause = elapsed();
    showCard({
      title: 'Paused',
      body: `<p>${state.sceneDesc.name} — ${remaining()} differences still hiding.</p>`,
      actions: [
        { label: 'Resume', primary: true, fn: () => togglePause() },
        { label: 'Quit to menu', fn: () => { state.paused = false; showScreen('menu'); } },
      ],
    });
  }
}

function toggleSound() {
  const nowMuted = setMuted(!isMuted());
  $('btn-sound').textContent = nowMuted ? '🔇 Muted' : '🔊 Sound';
  $('btn-sound').setAttribute('aria-pressed', String(!nowMuted));
  if (!nowMuted) { startMusic(); sfx.click(); }
}

$('btn-map').addEventListener('click', () => { sfx.page(); showScreen('map'); });
$('btn-awards').addEventListener('click', () => { sfx.page(); showScreen('awards'); });
$('btn-help').addEventListener('click', showHelp);
$('btn-sound').addEventListener('click', toggleSound);
$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-quit').addEventListener('click', () => showScreen('menu'));
document.querySelectorAll('[data-goto]').forEach((el) =>
  el.addEventListener('click', () => showScreen(el.dataset.goto)));

/* ------------------------------------------------------------ clock loop */

function formatTime(secs) {
  const m = Math.floor(secs / 60), s = Math.floor(secs % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

let lastWholeSecond = -1;
function tick() {
  if (state.screen === 'play' && state.built && !state.over && !state.paused) {
    if (state.mode === 'blitz') {
      state.blitzLeft -= 1 / 60;
      $('hud-time').textContent = formatTime(Math.max(0, state.blitzLeft));
      const whole = Math.ceil(state.blitzLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) sfx.tick();
      }
      if (state.blitzLeft <= 0) { state.over = true; sfx.lose(); blitzOver(); }
    } else {
      $('hud-time').textContent = formatTime(elapsed());
    }
    // Keep marker pop / hint pulse / miss fade animating.
    if (state.hint || state.missMark ||
        state.built.differences.some((d) => d.found && performance.now() - (d.foundAt || 0) < 400)) {
      draw();
    }
  }
  requestAnimationFrame(tick);
}

/* ------------------------------------------------------------ boot + demo states
   ?demo=play&scene=41&found=3  mid-game with markers + counter (screenshots)
   ?demo=map / ?demo=menu / ?demo=awards / ?demo=win                     */

function boot() {
  renderModeGrid();
  renderMenuStats();
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');
  if (demo === 'map' || demo === 'awards' || demo === 'menu') {
    showScreen(demo);
  } else if (demo === 'play' || demo === 'win') {
    const idx = clamp(Number(params.get('scene') || 0), 0, TOTAL_SCENES - 1);
    state.mode = params.get('mode') || 'campaign';
    startScene(CATALOGUE[idx]);
    const found = clamp(Number(params.get('found') || 3), 0, state.built.differences.length - 1);
    state.built.differences.slice(0, found).forEach((d, i) => {
      d.found = true;
      d.foundAt = performance.now() - 1000 - i;
    });
    state.score = found * 175 + 250;
    state.streak = found;
    state.elapsedBeforePause = 74;
    state.startedAt = performance.now();
    if (demo === 'win') {
      state.built.differences.forEach((d) => { d.found = true; d.foundAt = performance.now() - 1000; });
      state.over = true;
      showCard({
        title: 'Flawless! ✨',
        body: `<div class="big-stars">★★★</div>
          <p>${state.sceneDesc.name} — every lie exposed.</p>
          <table>
            <tr><td>Time</td><td>1:14</td></tr>
            <tr><td>Misses / hints</td><td>0 / 0</td></tr>
            <tr><td>Clear bonus</td><td>+700</td></tr>
            <tr><td>Score</td><td>${(state.score + 700).toLocaleString('en-US')}</td></tr>
          </table>`,
        actions: [
          { label: 'Next scene →', primary: true, fn: () => {} },
          { label: 'Atlas map', fn: () => showScreen('map') },
          { label: 'Menu', fn: () => showScreen('menu') },
        ],
      });
    }
    setStatus(`${found} found — ${remaining()} differences still hiding. Click either picture.`, 'good');
    updateHud();
    draw();
  } else {
    showScreen('menu');
  }
  requestAnimationFrame(tick);
}

boot();
