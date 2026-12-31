import { MONTHS_DATA } from './data.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(ctx, text, maxWidth, maxLines = 2) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['—'];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Append remaining safely with ellipsis if too long
        const rest = words.slice(i).join(' ');
        let trimmed = rest;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(trimmed === rest ? rest : `${trimmed}…`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSmallGrape(ctx, cx, cy, r = 9) {
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
  grad.addColorStop(0, '#F1D9F7');
  grad.addColorStop(0.4, '#BFA0E8');
  grad.addColorStop(1, '#4C2A72');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.88, r, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(232, 205, 145, 0.45)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.28, cy - r * 0.32, r * 0.22, r * 0.3, -0.35, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Generates an elegant 1080x1920 Instagram Story / WhatsApp Wish Card PNG.
 */
export async function renderWishCard({ canvas, wishes, photoDataUrl = null, includePhoto = true }) {
  if (!canvas) return null;
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Celestial midnight gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1B1033');
  bg.addColorStop(0.45, '#2C1847');
  bg.addColorStop(0.78, '#382052');
  bg.addColorStop(1, '#180E2E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft radial lavender glows
  const glowTop = ctx.createRadialGradient(540, 210, 40, 540, 210, 520);
  glowTop.addColorStop(0, 'rgba(191, 160, 232, 0.22)');
  glowTop.addColorStop(1, 'rgba(27, 16, 51, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, W, 820);

  const glowBot = ctx.createRadialGradient(540, 1740, 40, 540, 1740, 460);
  glowBot.addColorStop(0, 'rgba(235, 201, 232, 0.16)');
  glowBot.addColorStop(1, 'rgba(27, 16, 51, 0)');
  ctx.fillStyle = glowBot;
  ctx.fillRect(0, 1250, W, 670);

  // Subtle deterministic starfield
  let seed = 2027;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 95; i += 1) {
    const sx = rand() * W;
    const sy = rand() * H;
    const sr = rand() * 1.9 + 0.4;
    ctx.fillStyle = rand() > 0.68 ? '#E8CD91' : '#FFFFFF';
    ctx.globalAlpha = rand() * 0.48 + 0.14;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Delicate double outer frame
  ctx.strokeStyle = 'rgba(232, 205, 145, 0.32)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(191, 160, 232, 0.18)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 26);
  ctx.stroke();

  // Crescent Moon at top center
  ctx.save();
  ctx.fillStyle = '#E8CD91';
  ctx.shadowColor = 'rgba(232, 205, 145, 0.45)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(540, 128, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1E1238';
  ctx.beginPath();
  ctx.arc(552, 118, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Header typography
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(230, 215, 245, 0.78)';
  ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('LAS 12 UVAS DE LA SUERTE', 540, 202);

  ctx.fillStyle = '#E8CD91';
  ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('MY TWELVE WISHES FOR 2027', 540, 266);

  // Subtle decorative divider with grapes
  ctx.strokeStyle = 'rgba(232, 205, 145, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(220, 298);
  ctx.lineTo(485, 298);
  ctx.moveTo(595, 298);
  ctx.lineTo(860, 298);
  ctx.stroke();
  drawSmallGrape(ctx, 520, 298, 7);
  drawSmallGrape(ctx, 540, 294, 8);
  drawSmallGrape(ctx, 560, 298, 7);

  // Optional circular gold-rimmed selfie photo
  let gridTop = 340;
  if (includePhoto && photoDataUrl) {
    try {
      const img = await loadImage(photoDataUrl);
      const r = 74;
      const cx = 540;
      const cy = 406;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Cover crop inside circle
      const scale = Math.max((r * 2) / img.width, (r * 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = '#E8CD91';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.stroke();
      gridTop = 516;
    } catch {
      // If photo fails to decode, continue gracefully without it
    }
  }

  // 12 Wishes arranged in a clean 2-column × 6-row grid
  const colGap = 32;
  const rowGap = 20;
  const marginX = 86;
  const cardW = (W - marginX * 2 - colGap) / 2;
  const availH = 1710 - gridTop;
  const cardH = Math.min(200, Math.floor((availH - rowGap * 5) / 6));

  MONTHS_DATA.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = marginX + col * (cardW + colGap);
    const y = gridTop + row * (cardH + rowGap);

    // Subtle glassmorphism card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    drawRoundedRect(ctx, x, y, cardW, cardH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230, 215, 245, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Small grape accent
    drawSmallGrape(ctx, x + 32, y + 36, 9);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#E8CD91';
    ctx.font = '600 18px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(`${m.num} — ${m.month}`, x + 52, y + 42);

    const wishText = wishes[i] && wishes[i].trim() ? wishes[i].trim() : 'A quiet wish for light & growth';
    ctx.fillStyle = wishes[i] && wishes[i].trim() ? '#FFFFFF' : 'rgba(230, 215, 245, 0.52)';
    ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';

    const lines = wrapLines(ctx, wishText, cardW - 44, cardH > 165 ? 3 : 2);
    lines.forEach((ln, li) => {
      ctx.fillText(ln, x + 24, y + 84 + li * 30);
    });
  });

  // Footer quote
  ctx.textAlign = 'center';
  ctx.fillStyle = '#EBC9E8';
  ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('“12 grapes. 12 wishes. 12 months. A beautiful new beginning.”', 540, 1785);

  ctx.fillStyle = 'rgba(232, 205, 145, 0.72)';
  ctx.font = '500 19px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('HAPPY NEW YEAR 2027', 540, 1832);

  return canvas.toDataURL('image/png');
}
