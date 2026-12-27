import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fluidCurl, clamp01, easeOutQuart } from '../utils/dustEngine';
import { transmissionAudio } from '../utils/transmissionAudio';

const DARK_RGB = '224, 234, 255';
const LIGHT_RGB = '14, 16, 22';

/**
 * Samples text glyphs, card perimeter, and input borders inside `cardEl` into
 * background-matched tiny dust particles that spread wide on burst.
 */
function sampleContainerParticles(cardEl, isDark) {
  if (!cardEl) return [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardRect = cardEl.getBoundingClientRect();
  if (cardRect.width <= 0 || cardRect.height <= 0) return [];

  const offscreen = document.createElement('canvas');
  offscreen.width = vw;
  offscreen.height = vh;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return [];

  const walker = document.createTreeWalker(cardEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;

  while ((node = walker.nextNode())) {
    const raw = node.textContent;
    if (!raw || !raw.trim()) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest('[aria-hidden="true"]')) continue;
    const style = window.getComputedStyle(parent);
    if (style.display === 'none' || style.visibility === 'hidden') continue;

    const fontSize = parseFloat(style.fontSize) || 14;
    octx.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
    const transform = style.textTransform;
    octx.fillStyle = isDark ? 'rgba(224,234,255,0.92)' : 'rgba(14,16,22,0.92)';

    const metrics = octx.measureText('M');
    const ascent = metrics.fontBoundingBoxAscent ?? fontSize * 0.85;
    const descent = metrics.fontBoundingBoxDescent ?? fontSize * 0.2;

    for (let i = 0; i < raw.length; i += 1) {
      const ch = raw[i];
      if (!ch || /\s/.test(ch)) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;

      let glyph = ch;
      if (transform === 'uppercase') glyph = ch.toUpperCase();
      else if (transform === 'lowercase') glyph = ch.toLowerCase();

      const halfLeading = (r.height - (ascent + descent)) / 2;
      octx.textBaseline = 'alphabetic';
      octx.fillText(glyph, r.left, r.top + halfLeading + ascent);
    }
  }

  octx.strokeStyle = isDark ? 'rgba(224, 234, 255, 0.65)' : 'rgba(14, 16, 22, 0.65)';
  octx.lineWidth = 1.5;
  octx.beginPath();
  octx.roundRect(cardRect.left, cardRect.top, cardRect.width, cardRect.height, 16);
  octx.stroke();

  const fields = cardEl.querySelectorAll('input, textarea');
  fields.forEach((field) => {
    const fr = field.getBoundingClientRect();
    if (fr.width > 0 && fr.height > 0) {
      octx.beginPath();
      octx.roundRect(fr.left, fr.top, fr.width, fr.height, 12);
      octx.stroke();
    }
  });

  const imgData = octx.getImageData(0, 0, vw, vh).data;
  const rawPoints = [];
  const xStart = Math.max(0, Math.floor(cardRect.left) - 4);
  const xEnd = Math.min(vw, Math.ceil(cardRect.right) + 4);
  const yStart = Math.max(0, Math.floor(cardRect.top) - 4);
  const yEnd = Math.min(vh, Math.ceil(cardRect.bottom) + 4);

  for (let py = yStart; py < yEnd; py += 2) {
    for (let px = xStart; px < xEnd; px += 2) {
      const idx = (py * vw + px) * 4;
      const a = imgData[idx + 3];
      if (a > 24) {
        rawPoints.push({
          x: px,
          y: py,
          nx: (px - cardRect.left) / Math.max(1, cardRect.width),
          a: a / 255,
        });
      }
    }
  }

  const maxPts = 2600;
  const stride = Math.max(1, Math.ceil(rawPoints.length / maxPts));
  const out = [];
  const cx = cardRect.left + cardRect.width * 0.5;
  const cy = cardRect.top + cardRect.height * 0.5;

  for (let i = 0; i < rawPoints.length; i += stride) {
    const pt = rawPoints[i];
    const angle = Math.atan2(pt.y - cy, pt.x - cx) + (Math.random() - 0.5) * 1.4;
    const dist = 160 + Math.random() * 380;
    out.push({
      x: pt.x,
      y: pt.y,
      sx: pt.x + Math.cos(angle) * dist,
      sy: pt.y + Math.sin(angle) * dist,
      nx: pt.nx,
      a: pt.a,
      size: 0.85 + Math.random() * 1.2,
      delay: pt.nx * 0.18 + Math.random() * 0.08,
    });
  }
  return out;
}

export default function DustCardReveal({ expanded, children }) {
  const [renderCard, setRenderCard] = useState(expanded);
  const [cardOpacity, setCardOpacity] = useState(expanded ? 1 : 0);

  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const prevExpandedRef = useRef(expanded);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (expanded === prevExpandedRef.current) return undefined;
    prevExpandedRef.current = expanded;

    transmissionAudio.playTransitionSound();

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (prefersReducedMotion) {
      setRenderCard(expanded);
      setCardOpacity(expanded ? 1 : 0);
      return undefined;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const canvas = canvasRef.current;
    const isDark = document.documentElement.classList.contains('dark');
    const rgb = isDark ? DARK_RGB : LIGHT_RGB;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas) {
      canvas.width = Math.ceil(vw * dpr);
      canvas.height = Math.ceil(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    }

    if (expanded) {
      setRenderCard(true);
      setCardOpacity(0);

      const frameId = requestAnimationFrame(() => {
        const cardEl = cardRef.current;
        if (!cardEl || !canvas) {
          setCardOpacity(1);
          return;
        }
        const particles = sampleContainerParticles(cardEl, isDark);
        const ctx = canvas.getContext('2d');
        const duration = 1080;
        const start = performance.now();
        let revealed = false;

        const tick = (now) => {
          const t = clamp01((now - start) / duration);
          const tSec = now * 0.001;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, vw, vh);

          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            const local = clamp01((t - p.delay) / (1 - p.delay));
            const ease = easeOutQuart(local);
            const inv = 1 - ease;
            const curl = fluidCurl(p.x, p.y, tSec * 1.5, 0.006);
            const px = p.x + (p.sx - p.x) * inv + curl.vx * 28 * inv;
            const py = p.y + (p.sy - p.y) * inv + curl.vy * 24 * inv;
            const alpha = p.a * (0.35 + 0.65 * ease) * (t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1);

            if (alpha > 0.01) {
              ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
              ctx.fillRect(px, py, p.size, p.size);
            }
          }

          if (!revealed && t >= 0.72) {
            revealed = true;
            setCardOpacity(1);
          }

          if (t < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            setCardOpacity(1);
            requestAnimationFrame(() => ctx.clearRect(0, 0, vw, vh));
          }
        };

        rafRef.current = requestAnimationFrame(tick);
      });

      return () => cancelAnimationFrame(frameId);
    }

    const cardEl = cardRef.current;
    if (!cardEl || !canvas) {
      setCardOpacity(0);
      setRenderCard(false);
      return undefined;
    }

    const particles = sampleContainerParticles(cardEl, isDark);
    const ctx = canvas.getContext('2d');
    setCardOpacity(0);
    const duration = 840;
    const start = performance.now();

    const tick = (now) => {
      const t = clamp01((now - start) / duration);
      const tSec = now * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const local = clamp01((t - p.delay * 0.5) / (1 - p.delay * 0.5));
        const ease = local * local * (3 - 2 * local);
        const curl = fluidCurl(p.x, p.y, tSec * 1.7, 0.006);
        const px = p.x + (p.sx - p.x) * ease + curl.vx * 32 * local;
        const py = p.y + (p.sy - p.y) * ease + curl.vy * 28 * local;
        const alpha = p.a * (1 - local);

        if (alpha > 0.01) {
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.fillRect(px, py, p.size, p.size);
        }
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        setRenderCard(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return undefined;
  }, [expanded]);

  return (
    <>
      {renderCard && (
        <div
          ref={cardRef}
          className="transition-opacity duration-500"
          style={{
            opacity: cardOpacity,
            pointerEvents: cardOpacity > 0.5 ? 'auto' : 'none',
          }}
        >
          {children}
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-30 pointer-events-none"
      />
    </>
  );
}
