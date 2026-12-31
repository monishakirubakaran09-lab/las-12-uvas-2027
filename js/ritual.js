import { MONTHS_DATA, createGrapeSVG } from './data.js';
import { countCompletedWishes } from './wishes.js';

/**
 * Triggers a gentle falling-and-dissolving grape animation inside a dedicated
 * container (always kept completely separate from the camera preview).
 */
export function triggerGrapeDrop(stageEl, grapeIndex = 0) {
  if (!stageEl) return;
  const floater = document.createElement('div');
  floater.className = 'falling-grape';
  floater.innerHTML = createGrapeSVG({ size: 54, glow: true, idSuffix: `drop-${grapeIndex}` });
  stageEl.appendChild(floater);

  // Force reflow so transition/keyframe fires cleanly every time
  void floater.offsetWidth;
  floater.classList.add('is-animating');

  window.setTimeout(() => {
    floater.remove();
  }, 1900);
}

/**
 * Renders the 12 small clickable month-dot progress indicator.
 */
export function renderMonthDots(containerEl, { currentIndex, wishes, onJump }) {
  if (!containerEl) return;
  containerEl.innerHTML = MONTHS_DATA.map((m, idx) => {
    const filled = wishes[idx] && wishes[idx].trim().length > 0;
    const isCurrent = idx === currentIndex;
    return `
      <button
        type="button"
        class="month-dot ${isCurrent ? 'current' : ''} ${filled ? 'filled' : ''}"
        data-month-index="${idx}"
        title="${m.num} — ${m.month}"
        aria-label="${m.num} ${m.month}${filled ? ' (saved)' : ''}"
        ${isCurrent ? 'aria-current="step"' : ''}
      >
        <span>${m.num}</span>
      </button>
    `;
  }).join('');

  containerEl.querySelectorAll('.month-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-month-index'));
      if (!Number.isNaN(idx) && onJump) onJump(idx);
    });
  });
}

export function getRitualProgressPct(wishes, currentIndex) {
  const completed = countCompletedWishes(wishes);
  const positional = Math.round(((currentIndex + 1) / 12) * 100);
  const savedPct = Math.round((completed / 12) * 100);
  return { completed, positional, savedPct };
}
