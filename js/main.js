import { MONTHS_DATA, createGrapeSVG, createClusterSVG } from './data.js';
import { loadWishes, saveWishes, clearWishes, countCompletedWishes } from './wishes.js';
import { chimeAudio } from './sound.js';
import { startCountdown } from './countdown.js';
import { CameraController } from './camera.js';
import { initStarfield, startCelebrationConfetti } from './celebration.js';
import { triggerGrapeDrop, renderMonthDots, getRitualProgressPct } from './ritual.js';
import { renderWishCard } from './wishcard.js';

const PAGES = ['welcome', 'tradition', 'ritual', 'camera', 'midnight', 'wishcard', 'celebration'];

const state = {
  activePage: 'welcome',
  currentGrape: 0,
  midnightGrape: 0,
  ritualPaused: false,
  midnightPaused: false,
  midnightUnlockedEarly: false,
  isMidnightArrived: false,
  wishes: loadWishes(),
  photoDataUrl: null,
  includePhotoOnCard: true,
  cardDataUrl: null,
};

let cameraCtrl = null;
let stopConfetti = null;
let toastTimer = null;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2600);
}

function updateMuteButtons() {
  const muted = chimeAudio.isMuted();
  $$('[data-mute-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(muted));
    btn.innerHTML = muted
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span>Muted</span>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span>Sound</span>`;
  });
}

function toggleMute() {
  chimeAudio.setMuted(!chimeAudio.isMuted());
  updateMuteButtons();
  showToast(chimeAudio.isMuted() ? 'Chime sound muted' : 'Chime sound enabled');
}

function stopCelebrationIfRunning() {
  if (stopConfetti) {
    stopConfetti();
    stopConfetti = null;
  }
}

function navigate(page) {
  if (!PAGES.includes(page)) return;

  // Privacy requirement: ALWAYS stop camera tracks when leaving the camera screen
  if (state.activePage === 'camera' && page !== 'camera' && cameraCtrl) {
    cameraCtrl.close({ clearPhoto: false });
  }

  // Stop celebration confetti when leaving final celebration screen
  if (state.activePage === 'celebration' && page !== 'celebration') {
    stopCelebrationIfRunning();
  }

  state.activePage = page;
  document.body.dataset.page = page;

  $$('.page').forEach((sec) => {
    const isTarget = sec.id === `page-${page}`;
    sec.classList.toggle('active', isTarget);
    sec.setAttribute('aria-hidden', String(!isTarget));
  });

  $$('[data-nav-page]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-nav-page') === page);
  });

  // Hide main header in full-screen Midnight mode for immersion
  const header = $('#site-header');
  if (header) header.classList.toggle('hidden-in-midnight', page === 'midnight');

  if (page === 'ritual') renderRitualStage();
  if (page === 'camera') syncCameraMeta();
  if (page === 'midnight') renderMidnightStage();
  if (page === 'wishcard') generateAndPreviewWishCard();
  if (page === 'celebration') {
    stopCelebrationIfRunning();
    stopConfetti = startCelebrationConfetti($('#confetti-canvas'));
    chimeAudio.playCelebration();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------- PAGE 2: TRADITION ---------------- */
function renderTraditionGrid() {
  const grid = $('#tradition-months-grid');
  if (!grid) return;
  grid.innerHTML = MONTHS_DATA.map(
    (m) => `
      <div class="tradition-grape-card">
        <div class="mini-grape-art">${createGrapeSVG({ size: 44, idSuffix: `trad-${m.num}` })}</div>
        <span class="tradition-num">${m.num}</span>
        <span class="tradition-month">${m.month}</span>
      </div>
    `
  ).join('');
}

/* ---------------- PAGE 3: INTERACTIVE 12 GRAPES RITUAL ---------------- */
function renderRitualStage() {
  const m = MONTHS_DATA[state.currentGrape];
  const { completed, positional } = getRitualProgressPct(state.wishes, state.currentGrape);

  $('#ritual-grape-art').innerHTML = createGrapeSVG({
    size: 132,
    glow: true,
    idSuffix: `rit-${m.num}`,
  });
  $('#ritual-count').textContent = `${m.num} / 12`;
  $('#ritual-month').textContent = m.month;
  $('#ritual-prompt').textContent = `“${m.prompt}”`;
  $('#ritual-saved-summary').textContent = `${completed} of 12 wishes saved`;
  $('#ritual-progress-fill').style.width = `${positional}%`;

  const input = $('#ritual-wish-input');
  input.value = state.wishes[state.currentGrape] || '';
  input.disabled = state.ritualPaused;

  const prevBtn = $('#ritual-prev-btn');
  prevBtn.disabled = state.currentGrape === 0;

  const nextBtn = $('#ritual-next-btn');
  nextBtn.innerHTML =
    state.currentGrape === 11
      ? '<span>Complete & View Wish Card</span>'
      : '<span>Next Grape</span>';

  const pauseBtn = $('#ritual-pause-btn');
  pauseBtn.textContent = state.ritualPaused ? 'Resume Ritual' : 'Pause';
  $('#ritual-paused-note').classList.toggle('show', state.ritualPaused);

  renderMonthDots($('#ritual-month-dots'), {
    currentIndex: state.currentGrape,
    wishes: state.wishes,
    onJump: (idx) => {
      state.currentGrape = idx;
      state.ritualPaused = false;
      chimeAudio.playChime(idx);
      triggerGrapeDrop($('#ritual-drop-stage'), idx);
      renderRitualStage();
    },
  });
}

function saveCurrentRitualWish() {
  const input = $('#ritual-wish-input');
  if (!input) return;
  state.wishes[state.currentGrape] = input.value;
  saveWishes(state.wishes);
  const completed = countCompletedWishes(state.wishes);
  $('#ritual-saved-summary').textContent = `${completed} of 12 wishes saved`;
  const dot = $(`#ritual-month-dots .month-dot[data-month-index="${state.currentGrape}"]`);
  if (dot) dot.classList.toggle('filled', input.value.trim().length > 0);
}

/* ---------------- PAGE 4: OPTIONAL CAMERA ---------------- */
function syncCameraMeta() {
  const m = MONTHS_DATA[state.currentGrape];
  $('#camera-grape-num').textContent = `${m.num} / 12`;
  $('#camera-month-label').textContent = m.month;
  $('#camera-prompt-line').textContent = m.prompt;
}

function initCameraExperience() {
  const videoEl = $('#camera-video');
  const canvasEl = $('#camera-capture-canvas');
  const previewImg = $('#camera-captured-img');
  const statusBox = $('#camera-status-msg');
  const openBtn = $('#open-camera-btn');
  const captureBtn = $('#capture-photo-btn');
  const retakeBtn = $('#retake-photo-btn');
  const switchBtn = $('#switch-camera-btn');
  const closeBtn = $('#close-camera-btn');
  const dropGrapeBtn = $('#camera-drop-grape-btn');

  cameraCtrl = new CameraController({
    videoEl,
    canvasEl,
    onStatusChange: ({ state: camState, canSwitch, message }) => {
      const placeholder = $('#camera-placeholder');
      const liveVideo = $('#camera-video');

      placeholder.classList.toggle('hidden', camState === 'active' || camState === 'captured');
      liveVideo.classList.toggle('hidden', camState !== 'active');
      previewImg.classList.toggle('hidden', camState !== 'captured');

      openBtn.classList.toggle('hidden', camState === 'active' || camState === 'captured');
      captureBtn.classList.toggle('hidden', camState !== 'active');
      retakeBtn.classList.toggle('hidden', camState !== 'captured');
      switchBtn.classList.toggle('hidden', !(camState === 'active' && canSwitch));
      closeBtn.classList.toggle('hidden', camState !== 'active' && camState !== 'captured');

      if (message) {
        statusBox.textContent = message;
        statusBox.classList.remove('hidden');
      } else {
        statusBox.textContent = '';
        statusBox.classList.add('hidden');
      }
    },
    onPhotoChange: (dataUrl) => {
      state.photoDataUrl = dataUrl;
      if (dataUrl) {
        previewImg.src = dataUrl;
        showToast('Photo captured — optional for your Wish Card');
      } else {
        previewImg.removeAttribute('src');
      }
      const photoToggleWrap = $('#wishcard-photo-toggle-wrap');
      if (photoToggleWrap) {
        photoToggleWrap.classList.toggle('hidden', !dataUrl);
      }
    },
  });

  openBtn.addEventListener('click', () => cameraCtrl.open('user'));
  captureBtn.addEventListener('click', () => cameraCtrl.capturePhoto());
  retakeBtn.addEventListener('click', () => cameraCtrl.retake());
  switchBtn.addEventListener('click', () => cameraCtrl.switchCamera());
  closeBtn.addEventListener('click', () => {
    cameraCtrl.close({ clearPhoto: false });
    showToast('Camera closed');
  });

  if (dropGrapeBtn) {
    dropGrapeBtn.addEventListener('click', () => {
      chimeAudio.playChime(state.currentGrape);
      triggerGrapeDrop($('#camera-drop-stage'), state.currentGrape);
    });
  }
}

function syncMidnightGate() {
  const lockOverlay = $('#midnight-lock-overlay');
  const activeContent = $('#midnight-active-content');
  const previewPill = $('#midnight-preview-pill');
  if (!lockOverlay || !activeContent) return;

  const isUnlocked = state.isMidnightArrived || state.midnightUnlockedEarly;
  lockOverlay.classList.toggle('hidden', isUnlocked);
  activeContent.classList.toggle('hidden', !isUnlocked);
  if (previewPill) {
    previewPill.classList.toggle('hidden', !state.midnightUnlockedEarly || state.isMidnightArrived);
  }
}

/* ---------------- PAGE 5: MIDNIGHT EXPERIENCE ---------------- */
function renderMidnightStage() {
  syncMidnightGate();
  const m = MONTHS_DATA[state.midnightGrape];
  $('#midnight-grape-art').innerHTML = createGrapeSVG({
    size: 140,
    glow: true,
    idSuffix: `mid-${m.num}`,
  });
  $('#midnight-count').textContent = `${m.num} / 12`;
  $('#midnight-month').textContent = m.month;
  $('#midnight-prompt').textContent = `“${m.prompt}”`;
  $('#midnight-progress-fill').style.width = `${Math.round(((state.midnightGrape + 1) / 12) * 100)}%`;

  const input = $('#midnight-wish-input');
  input.value = state.wishes[state.midnightGrape] || '';
  input.disabled = state.midnightPaused;

  $('#midnight-pause-btn').textContent = state.midnightPaused ? 'Resume' : 'Pause';
  $('#midnight-next-btn').textContent =
    state.midnightGrape === 11 ? 'Finish & Celebrate' : 'Ring & Next Grape';

  renderMonthDots($('#midnight-month-dots'), {
    currentIndex: state.midnightGrape,
    wishes: state.wishes,
    onJump: (idx) => {
      state.midnightGrape = idx;
      state.midnightPaused = false;
      chimeAudio.playChime(idx);
      triggerGrapeDrop($('#midnight-drop-stage'), idx);
      renderMidnightStage();
    },
  });
}

/* ---------------- PAGE 6: WISH CARD ---------------- */
async function generateAndPreviewWishCard() {
  const canvas = $('#wishcard-canvas');
  const toggleWrap = $('#wishcard-photo-toggle-wrap');
  const toggleEl = $('#include-photo-checkbox');

  if (toggleWrap) toggleWrap.classList.toggle('hidden', !state.photoDataUrl);
  if (toggleEl) toggleEl.checked = state.includePhotoOnCard;

  const dataUrl = await renderWishCard({
    canvas,
    wishes: state.wishes,
    photoDataUrl: state.photoDataUrl,
    includePhoto: state.includePhotoOnCard,
  });
  state.cardDataUrl = dataUrl;
}

function downloadWishCardPng() {
  if (!state.cardDataUrl) {
    showToast('Wish card is still rendering…');
    return;
  }
  const link = document.createElement('a');
  link.href = state.cardDataUrl;
  link.download = 'my-twelve-wishes-2027.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('Wish Card downloaded as PNG');
}

async function shareExperience() {
  const shareText =
    'I just made my 12 wishes for 2027 with Las 12 Uvas de la Suerte — 12 grapes, 12 wishes, 12 new chapters.';
  const shareUrl = window.location.href;

  try {
    if (navigator.share) {
      if (state.cardDataUrl && navigator.canShare) {
        const res = await fetch(state.cardDataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'my-twelve-wishes-2027.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Las 12 Uvas de la Suerte — 2027',
            text: shareText,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: 'Las 12 Uvas de la Suerte — 2027',
        text: shareText,
        url: shareUrl,
      });
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }

  await copyWebsiteLink();
}

async function copyWebsiteLink() {
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    showToast('Website link copied');
  } catch {
    showToast('Copy link from your browser address bar');
  }
}

/* ---------------- COUNTDOWN BINDINGS ---------------- */
function bindCountdown() {
  startCountdown((snap) => {
    // Update Welcome countdown
    const welcomeTimer = $('#welcome-countdown-grid');
    const welcomeHny = $('#welcome-hny-banner');
    const tzEl = $('#welcome-timezone');
    if (tzEl) tzEl.textContent = `Local time · ${snap.timezone}`;

    if (welcomeTimer && welcomeHny) {
      welcomeTimer.classList.toggle('hidden', snap.isPast);
      welcomeHny.classList.toggle('hidden', !snap.isPast);
      if (!snap.isPast) {
        $('#cd-days').textContent = snap.days;
        $('#cd-hours').textContent = snap.hours;
        $('#cd-minutes').textContent = snap.minutes;
        $('#cd-seconds').textContent = snap.seconds;
      }
    }

    // Update Midnight Experience countdown & soft unlock gate
    state.isMidnightArrived = snap.isPast;
    const midTimer = $('#midnight-countdown-line');
    if (midTimer) {
      midTimer.textContent = snap.isPast
        ? 'Happy New Year 2027 — Midnight has arrived'
        : `${snap.days}d · ${snap.hours}h · ${snap.minutes}m · ${snap.seconds}s (${snap.timezone})`;
    }

    const lockDigits = $('#midnight-lock-countdown');
    const lockTz = $('#midnight-lock-tz');
    if (lockDigits) {
      lockDigits.textContent =
        snap.days !== '00'
          ? `${snap.days}d : ${snap.hours}h : ${snap.minutes}m : ${snap.seconds}s`
          : `${snap.hours} : ${snap.minutes} : ${snap.seconds}`;
    }
    if (lockTz) lockTz.textContent = `Local time · ${snap.timezone}`;
    syncMidnightGate();
  });
}

/* ---------------- BOOTSTRAP ---------------- */
function init() {
  initStarfield($('#starfield-canvas'));

  // Inject Welcome cluster SVG
  const clusterHost = $('#welcome-grape-cluster');
  if (clusterHost) clusterHost.innerHTML = createClusterSVG({ size: 148 });

  renderTraditionGrid();
  initCameraExperience();
  bindCountdown();
  updateMuteButtons();

  // Navigation buttons
  $$('[data-nav-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav-page');
      navigate(target);
    });
  });

  // Mute controls
  $$('[data-mute-toggle]').forEach((btn) => {
    btn.addEventListener('click', toggleMute);
  });

  // Ritual controls
  $('#ritual-wish-input').addEventListener('input', saveCurrentRitualWish);

  $('#ritual-prev-btn').addEventListener('click', () => {
    saveCurrentRitualWish();
    if (state.currentGrape > 0) {
      state.currentGrape -= 1;
      state.ritualPaused = false;
      renderRitualStage();
    }
  });

  $('#ritual-next-btn').addEventListener('click', () => {
    saveCurrentRitualWish();
    if (state.ritualPaused) {
      state.ritualPaused = false;
    }
    if (state.currentGrape < 11) {
      state.currentGrape += 1;
      chimeAudio.playChime(state.currentGrape);
      triggerGrapeDrop($('#ritual-drop-stage'), state.currentGrape);
      renderRitualStage();
    } else {
      chimeAudio.playCelebration();
      navigate('wishcard');
    }
  });

  $('#ritual-pause-btn').addEventListener('click', () => {
    state.ritualPaused = !state.ritualPaused;
    renderRitualStage();
  });

  $('#ritual-chime-btn').addEventListener('click', () => {
    chimeAudio.playChime(state.currentGrape);
    triggerGrapeDrop($('#ritual-drop-stage'), state.currentGrape);
  });

  // Midnight Experience controls
  $('#midnight-wish-input').addEventListener('input', (e) => {
    state.wishes[state.midnightGrape] = e.target.value;
    saveWishes(state.wishes);
  });

  $('#midnight-next-btn').addEventListener('click', () => {
    state.wishes[state.midnightGrape] = $('#midnight-wish-input').value;
    saveWishes(state.wishes);
    state.midnightPaused = false;

    if (state.midnightGrape < 11) {
      state.midnightGrape += 1;
      chimeAudio.playChime(state.midnightGrape);
      triggerGrapeDrop($('#midnight-drop-stage'), state.midnightGrape);
      renderMidnightStage();
    } else {
      navigate('celebration');
    }
  });

  $('#midnight-chime-btn').addEventListener('click', () => {
    chimeAudio.playChime(state.midnightGrape);
    triggerGrapeDrop($('#midnight-drop-stage'), state.midnightGrape);
  });

  $('#midnight-pause-btn').addEventListener('click', () => {
    state.midnightPaused = !state.midnightPaused;
    renderMidnightStage();
  });

  $('#midnight-exit-btn').addEventListener('click', () => navigate('ritual'));

  const midnightPreviewBtn = $('#midnight-preview-btn');
  if (midnightPreviewBtn) {
    midnightPreviewBtn.addEventListener('click', () => {
      state.midnightUnlockedEarly = true;
      chimeAudio.playChime(state.midnightGrape);
      syncMidnightGate();
      renderMidnightStage();
      showToast('Previewing Midnight Experience early');
    });
  }

  // Wish Card controls
  $('#include-photo-checkbox').addEventListener('change', (e) => {
    state.includePhotoOnCard = e.target.checked;
    generateAndPreviewWishCard();
  });
  $('#download-card-btn').addEventListener('click', downloadWishCardPng);
  $('#share-card-btn').addEventListener('click', shareExperience);
  $('#copy-link-btn').addEventListener('click', copyWebsiteLink);

  // Final Celebration controls
  $('#celebration-download-btn').addEventListener('click', async () => {
    if (!state.cardDataUrl) await generateAndPreviewWishCard();
    downloadWishCardPng();
  });
  $('#celebration-share-btn').addEventListener('click', shareExperience);
  $('#start-again-btn').addEventListener('click', () => {
    clearWishes();
    state.wishes = Array(12).fill('');
    state.currentGrape = 0;
    state.midnightGrape = 0;
    state.ritualPaused = false;
    state.midnightPaused = false;
    if (cameraCtrl) cameraCtrl.close({ clearPhoto: true });
    state.cardDataUrl = null;
    showToast('Ready for a fresh set of 12 wishes');
    navigate('welcome');
  });

  // Safety: stop camera tracks on tab close/unload
  window.addEventListener('beforeunload', () => {
    if (cameraCtrl) cameraCtrl.stopStreamOnly();
  });

  document.body.dataset.page = 'welcome';
  renderRitualStage();
}

document.addEventListener('DOMContentLoaded', init);
