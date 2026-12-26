// ============================================================
// DUST PARTICLE & CHOREOGRAPHY ENGINE
// ============================================================

export function createGlowSprite(r, g, b, size = 20, sharpness = 0.28) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
  grad.addColorStop(sharpness, `rgba(${r}, ${g}, ${b}, 0.72)`);
  grad.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.16)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function createDustSprites() {
  return {
    // Burst & nebula palette matching uixmat.dev (white-hot core -> cool periwinkle -> deep cosmic indigo)
    white: createGlowSprite(255, 255, 255, 20, 0.26),
    ice: createGlowSprite(212, 224, 255, 20, 0.26),
    periwinkle: createGlowSprite(138, 156, 238, 22, 0.3),
    indigo: createGlowSprite(102, 118, 214, 22, 0.3),
    deepBlue: createGlowSprite(72, 86, 176, 24, 0.32),
    // Crisp chromatic RGB static shimmer sprites for settled text
    cyan: createGlowSprite(130, 225, 255, 14, 0.35),
    magenta: createGlowSprite(235, 145, 255, 14, 0.35),
    mint: createGlowSprite(155, 245, 215, 14, 0.35),
    lavender: createGlowSprite(152, 165, 248, 14, 0.35),
    crispWhite: createGlowSprite(248, 250, 255, 14, 0.38),
    // Light mode crisp ink/indigo-slate sprites
    ink: createGlowSprite(14, 16, 22, 16, 0.34),
    slate: createGlowSprite(52, 62, 92, 18, 0.3),
    cobalt: createGlowSprite(64, 82, 162, 18, 0.3),
  };
}

function drawTrackedText(ctx, text, centerX, y, spacing) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * spacing;
  let cursorX = centerX - totalWidth / 2;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + spacing;
  });
  ctx.textAlign = 'center';
}

export function sampleTextTargets(
  lines,
  {
    width,
    height,
    fontSize,
    fontFamily = "'Inter', 'Helvetica Neue', Arial, sans-serif",
    fontWeight = 500,
    lineHeight = 1.24,
    letterSpacing = 0,
    maxParticles = 4800,
    centerYOffset = 0,
  }
) {
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.floor(width));
  off.height = Math.max(1, Math.floor(height));
  const ctx = off.getContext('2d', { willReadFrequently: true });

  ctx.clearRect(0, 0, off.width, off.height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

  const lineArr = Array.isArray(lines) ? lines : String(lines).split('\n');
  const totalH = (lineArr.length - 1) * fontSize * lineHeight;
  const startY = off.height / 2 + centerYOffset - totalH / 2;

  lineArr.forEach((line, i) => {
    const y = startY + i * fontSize * lineHeight;
    if (letterSpacing !== 0) {
      drawTrackedText(ctx, line, off.width / 2, y, letterSpacing);
    } else {
      ctx.fillText(line, off.width / 2, y);
    }
  });

  const img = ctx.getImageData(0, 0, off.width, off.height).data;
  const raw = [];
  const step = 2;

  let minX = off.width;
  let maxX = 0;
  let minY = off.height;
  let maxY = 0;

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const alpha = img[(y * off.width + x) * 4 + 3];
      if (alpha > 85) {
        const px = x + (Math.random() - 0.5) * 1.4;
        const py = y + (Math.random() - 0.5) * 1.4;
        raw.push({ x: px, y: py, alpha: alpha / 255 });
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
    }
  }

  let selected = raw;
  if (raw.length > maxParticles) {
    selected = [];
    const ratio = maxParticles / raw.length;
    for (let i = 0; i < raw.length; i += 1) {
      if (Math.random() < ratio) selected.push(raw[i]);
    }
  }

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);

  return {
    points: selected.map((pt) => ({
      x: pt.x,
      y: pt.y,
      nx: (pt.x - minX) / spanX,
      ny: (pt.y - minY) / spanY,
      alpha: pt.alpha,
    })),
    bounds: { minX, maxX, minY, maxY, spanX, spanY },
  };
}

export function fluidCurl(x, y, t, scale = 0.0045) {
  const sx = x * scale;
  const sy = y * scale;
  const a = Math.sin(sx * 1.7 + t * 1.3) * Math.cos(sy * 1.9 - t * 0.9);
  const b = Math.cos(sx * 2.1 - t * 1.1) * Math.sin(sy * 1.5 + t * 1.4);
  return {
    vx: (a - b) * 1.1,
    vy: (a + b) * 1.1,
  };
}

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}
