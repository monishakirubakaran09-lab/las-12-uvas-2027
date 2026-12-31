export const MONTHS_DATA = [
  {
    index: 0,
    num: '01',
    month: 'JANUARY',
    short: 'Jan',
    prompt: 'What beautiful new beginning do you wish for?',
  },
  {
    index: 1,
    num: '02',
    month: 'FEBRUARY',
    short: 'Feb',
    prompt: 'What do you want to give more love and attention to?',
  },
  {
    index: 2,
    num: '03',
    month: 'MARCH',
    short: 'Mar',
    prompt: 'What is one brave step you want to take?',
  },
  {
    index: 3,
    num: '04',
    month: 'APRIL',
    short: 'Apr',
    prompt: 'What new skill or experience do you want to explore?',
  },
  {
    index: 4,
    num: '05',
    month: 'MAY',
    short: 'May',
    prompt: 'What beautiful memories do you want to create?',
  },
  {
    index: 5,
    num: '06',
    month: 'JUNE',
    short: 'Jun',
    prompt: 'What do you want to feel more often?',
  },
  {
    index: 6,
    num: '07',
    month: 'JULY',
    short: 'Jul',
    prompt: 'What dream do you want to move closer to?',
  },
  {
    index: 7,
    num: '08',
    month: 'AUGUST',
    short: 'Aug',
    prompt: 'What personal achievement are you working towards?',
  },
  {
    index: 8,
    num: '09',
    month: 'SEPTEMBER',
    short: 'Sep',
    prompt: 'What do you want to be proud of?',
  },
  {
    index: 9,
    num: '10',
    month: 'OCTOBER',
    short: 'Oct',
    prompt: 'What would you like to leave behind?',
  },
  {
    index: 10,
    num: '11',
    month: 'NOVEMBER',
    short: 'Nov',
    prompt: 'What are you most grateful for?',
  },
  {
    index: 11,
    num: '12',
    month: 'DECEMBER',
    short: 'Dec',
    prompt: 'What do you hope to celebrate when 2027 ends?',
  },
];

/**
 * Generates an elegant, shaded single-grape SVG (botanical style, no emojis).
 */
export function createGrapeSVG({ size = 84, glow = false, idSuffix = 'g' } = {}) {
  const uid = `${idSuffix}-${Math.random().toString(36).slice(2, 7)}`;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="grape-body-${uid}" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#F2DCF8" />
          <stop offset="28%" stop-color="#C9A4EC" />
          <stop offset="68%" stop-color="#7B4BA8" />
          <stop offset="100%" stop-color="#382052" />
        </radialGradient>
        <radialGradient id="grape-rim-${uid}" cx="70%" cy="78%" r="42%">
          <stop offset="0%" stop-color="#EBC9E8" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#1B1033" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="grape-stem-${uid}" x1="48" y1="6" x2="54" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E8CD91" />
          <stop offset="100%" stop-color="#7C5E3B" />
        </linearGradient>
        <filter id="grape-glow-${uid}" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g ${glow ? `filter="url(#grape-glow-${uid})"` : ''}>
        <path d="M51 24 C50 16, 54 11, 59 8" stroke="url(#grape-stem-${uid})" stroke-width="2.4" stroke-linecap="round" />
        <path d="M51 19 C43 13, 36 16, 33 21 C40 22, 46 21, 51 19 Z" fill="#8C6FB0" fill-opacity="0.65" />
        <ellipse cx="50" cy="56" rx="28" ry="32" fill="url(#grape-body-${uid})" />
        <ellipse cx="50" cy="56" rx="28" ry="32" fill="url(#grape-rim-${uid})" />
        <ellipse cx="38" cy="40" rx="8.5" ry="12" transform="rotate(-18 38 40)" fill="#FFFFFF" fill-opacity="0.32" />
        <circle cx="35" cy="36" r="2.8" fill="#FFFFFF" fill-opacity="0.58" />
        <ellipse cx="50" cy="56" rx="28" ry="32" stroke="#E8CD91" stroke-opacity="0.3" stroke-width="1" />
      </g>
    </svg>
  `.trim();
}

/**
 * Generates an elegant celestial grape cluster SVG for the Welcome screen.
 */
export function createClusterSVG({ size = 150 } = {}) {
  const grapes = [
    [50, 36, 11], [38, 40, 10.5], [62, 40, 10.5],
    [32, 54, 10.5], [46, 52, 11], [58, 53, 11], [70, 55, 10],
    [39, 67, 10.5], [52, 68, 11], [63, 68, 10],
    [46, 81, 10], [56, 81, 9.5],
    [51, 93, 9],
  ];
  const circles = grapes
    .map(
      ([cx, cy, r], i) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#cluster-grad)" stroke="rgba(232,205,145,0.28)" stroke-width="0.8" />
      <ellipse cx="${cx - r * 0.34}" cy="${cy - r * 0.34}" rx="${r * 0.28}" ry="${r * 0.38}" transform="rotate(-22 ${cx - r * 0.34} ${cy - r * 0.34})" fill="rgba(255,255,255,${i % 2 === 0 ? 0.34 : 0.25})" />
    `
    )
    .join('');

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="cluster-grad" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#F1D9F7" />
          <stop offset="32%" stop-color="#BFA0E8" />
          <stop offset="72%" stop-color="#6B3D96" />
          <stop offset="100%" stop-color="#2D1946" />
        </radialGradient>
        <linearGradient id="cluster-leaf" x1="25" y1="12" x2="62" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E8CD91" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#7B5AA3" stop-opacity="0.55" />
        </linearGradient>
      </defs>
      <path d="M50 28 C49 18, 52 10, 60 6" stroke="#E8CD91" stroke-width="2" stroke-linecap="round" opacity="0.85" />
      <path d="M50 18 C60 11, 70 15, 72 22 C63 23, 55 21, 50 18 Z" fill="url(#cluster-leaf)" />
      <path d="M49 20 C39 10, 26 14, 24 22 C33 25, 42 23, 49 20 Z" fill="url(#cluster-leaf)" opacity="0.82" />
      <path d="M50 22 C44 26, 40 30, 38 35" stroke="#E8CD91" stroke-width="1" stroke-opacity="0.5" fill="none" />
      ${circles}
    </svg>
  `.trim();
}
