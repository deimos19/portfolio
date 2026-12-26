import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  fluidCurl,
  clamp01,
} from '../utils/dustEngine';
import { transmissionAudio } from '../utils/transmissionAudio';

const MAX_PARTICLES = 5600;
const CHOREOGRAPHIES = ['vortexSwirl', 'ribbonWind', 'galacticArc'];
const DARK_RGB = '224, 234, 255';
const LIGHT_RGB = '14, 16, 22';

function sampleSectionTextParticles(rootEl, isDark) {
  if (!rootEl) return [];

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cw = Math.max(10, vw);
  const ch = Math.max(10, vh);

  const offscreen = document.createElement('canvas');
  offscreen.width = cw;
  offscreen.height = ch;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return [];

  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;

  while ((node = walker.nextNode())) {
    const raw = node.textContent;
    if (!raw || !raw.trim()) continue;

    const parent = node.parentElement;
    if (!parent) continue;
    if (parent.closest('[aria-hidden="true"]')) continue;

    const tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') continue;

    const style = window.getComputedStyle(parent);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      parseFloat(style.opacity) < 0.05
    ) {
      continue;
    }

    const fontSize = parseFloat(style.fontSize) || 14;
    const font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
    const transform = style.textTransform;
    octx.font = font;
    octx.fillStyle = isDark ? 'rgba(224, 234, 255, 0.95)' : 'rgba(14, 16, 22, 0.95)';

    const metrics = octx.measureText('M');
    const fontAscent = metrics.fontBoundingBoxAscent ?? fontSize * 0.85;
    const fontDescent = metrics.fontBoundingBoxDescent ?? fontSize * 0.2;

    for (let i = 0; i < raw.length; i += 1) {
      const chRaw = raw[i];
      if (!chRaw || /\s/.test(chRaw)) continue;

      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw) continue;

      let glyph = chRaw;
      if (transform === 'uppercase') glyph = chRaw.toUpperCase();
      else if (transform === 'lowercase') glyph = chRaw.toLowerCase();

      const halfLeading = (rect.height - (fontAscent + fontDescent)) / 2;
      const drawY = rect.top + halfLeading;
      octx.textBaseline = 'alphabetic';
      octx.fillText(glyph, rect.left, drawY + fontAscent);
    }
  }

  const imgData = octx.getImageData(0, 0, cw, ch).data;
  const rawPoints = [];

  for (let py = 0; py < ch; py += 2) {
    for (let px = 0; px < cw; px += 2) {
      const idx = (py * cw + px) * 4;
      const a = imgData[idx + 3];
      if (a > 24) {
        rawPoints.push({
          x: px,
          y: py,
          nx: px / Math.max(1, cw),
          ny: py / Math.max(1, ch),
          a: a / 255,
        });
      }
    }
  }

  const stride = Math.max(1, Math.ceil(rawPoints.length / MAX_PARTICLES));
  const points = [];
  for (let i = 0; i < rawPoints.length; i += stride) {
    points.push(rawPoints[i]);
  }
  return points;
}

function computeWideBurstPoint(p, choreography, vw, vh, dir) {
  const cx = vw * 0.5;
  const cy = vh * 0.5;
  const minDim = Math.min(vw, vh);

  if (choreography === 'vortexSwirl') {
    const vxCenter = cx + dir * vw * 0.08;
    const vyCenter = cy;
    const spiralAngle = p.seedA * Math.PI * 2 + 1.8 * dir;
    const spiralR = minDim * (0.06 + 0.56 * Math.pow(p.seedB, 0.95));
    return {
      x: vxCenter + Math.cos(spiralAngle) * spiralR * 1.55 + p.seedC * vw * 0.14,
      y: vyCenter + Math.sin(spiralAngle) * spiralR * 0.95 + (p.seedA - 0.5) * vh * 0.22,
    };
  }

  if (choreography === 'galacticArc') {
    const arcX = cx + (p.nx - 0.5) * vw * 0.9 + p.seedC * vw * 0.18;
    const arcY =
      cy -
      minDim * (0.08 + 0.22 * Math.sin(p.nx * Math.PI)) * dir +
      (p.seedB - 0.5) * vh * 0.55;
    return { x: arcX, y: arcY };
  }

  const waveX = cx + (p.nx - 0.5) * vw * 0.88 + dir * 90 + p.seedC * vw * 0.14;
  const waveLift = Math.sin(p.nx * Math.PI * 1.5 - dir * 1.1) * vh * 0.24;
  return {
    x: waveX,
    y: cy + waveLift + (p.seedB - 0.5) * vh * 0.52,
  };
}

/**
 * Single-window stage where particles burst outward with accelerating speed
 * and flow directly through a continuous Hermite velocity spline into the next
 * section's typography — zero stopping, zero pausing, zero gap.
 */
export default function DustStage({
  activeKey,
  direction = 1,
  onPhaseChange,
  children,
}) {
  const [renderedKey, setRenderedKey] = useState(activeKey);
  const [phase, setPhase] = useState('idle');
  const [contentVisible, setContentVisible] = useState(true);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const phaseRef = useRef('idle');
  const renderedKeyRef = useRef(activeKey);
  const pendingKeyRef = useRef(activeKey);
  const directionRef = useRef(direction);
  const liveParticlesRef = useRef([]);
  const choreoIdxRef = useRef(0);
  const activeChoreoRef = useRef('vortexSwirl');

  phaseRef.current = phase;
  renderedKeyRef.current = renderedKey;
  directionRef.current = direction;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startAuroraTransition = (nextKey) => {
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (prefersReducedMotion) {
      setRenderedKey(nextKey);
      setPhase('idle');
      setContentVisible(true);
      return;
    }

    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !stageEl) {
      setRenderedKey(nextKey);
      setPhase('idle');
      setContentVisible(true);
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(vw * dpr);
    canvas.height = Math.ceil(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;

    const ctx = canvas.getContext('2d');
    const isDark = document.documentElement.classList.contains('dark');
    const rgb = isDark ? DARK_RGB : LIGHT_RGB;
    const outPoints = sampleSectionTextParticles(stageEl, isDark);
    const dir = directionRef.current >= 0 ? 1 : -1;

    const choreo = CHOREOGRAPHIES[choreoIdxRef.current % CHOREOGRAPHIES.length];
    choreoIdxRef.current += 1;
    activeChoreoRef.current = choreo;

    transmissionAudio.playMorphWhoosh(0.85);

    const live = outPoints.map((pt) => {
      const staggerKey = dir > 0 ? pt.nx : 1 - pt.nx;
      const base = {
        x: pt.x,
        y: pt.y,
        prevX: pt.x,
        prevY: pt.y,
        vx: 0,
        vy: 0,
        startX: pt.x,
        startY: pt.y,
        nx: pt.nx,
        ny: pt.ny,
        baseAlpha: pt.a,
        alpha: pt.a,
        size: 0.85 + Math.random() * 1.2,
        delay: staggerKey * 0.16 + Math.random() * 0.04,
        seedA: Math.random(),
        seedB: Math.random(),
        seedC: (Math.random() - 0.5) * 2,
        phase: Math.random() * Math.PI * 2,
      };
      const mid = computeWideBurstPoint(base, choreo, vw, vh, dir);
      base.midX = mid.x;
      base.midY = mid.y;
      return base;
    });
    liveParticlesRef.current = live;

    if (ctx && live.length > 0) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      for (let i = 0; i < live.length; i += 1) {
        const p = live[i];
        ctx.fillStyle = `rgba(${rgb}, ${p.baseAlpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }

    phaseRef.current = 'aurora-in';
    setPhase('aurora-in');
    onPhaseChange?.('aurora-in');
    setContentVisible(false);

    const inwardMs = 760;
    const startTime = performance.now();
    let prevFrameTime = startTime;

    const renderAuroraIn = (now) => {
      const elapsed = now - startTime;
      const dt = Math.max(0.004, (now - prevFrameTime) / 1000);
      prevFrameTime = now;
      const t = clamp01(elapsed / inwardMs);
      const tSec = now * 0.001;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      for (let i = 0; i < live.length; i += 1) {
        const p = live[i];
        const lp = clamp01((t - p.delay) / (1 - p.delay));
        // Ease-IN (lp^1.55): particles accelerate out of text and arrive at peak IN FULL MOTION (never stopping!)
        const ease = Math.pow(lp, 1.55);
        const curlBell = Math.sin(lp * Math.PI * 0.65);
        const curl = fluidCurl(p.startX, p.startY, tSec * 1.45);

        p.prevX = p.x;
        p.prevY = p.y;
        p.x = p.startX + (p.midX - p.startX) * ease + curl.vx * 48 * curlBell;
        p.y = p.startY + (p.midY - p.startY) * ease + curl.vy * 42 * curlBell;

        p.vx = (p.x - p.prevX) / dt;
        p.vy = (p.y - p.prevY) / dt;
        p.alpha = clamp01(p.baseAlpha * 0.86);

        ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      if (elapsed < inwardMs) {
        rafRef.current = requestAnimationFrame(renderAuroraIn);
      } else {
        phaseRef.current = 'prepare';
        setRenderedKey(pendingKeyRef.current);
        setPhase('prepare');
        onPhaseChange?.('prepare');
      }
    };

    rafRef.current = requestAnimationFrame(renderAuroraIn);
  };

  useEffect(() => {
    pendingKeyRef.current = activeKey;
    if (phaseRef.current !== 'idle') return;
    if (activeKey === renderedKeyRef.current) return;
    startAuroraTransition(activeKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  useLayoutEffect(() => {
    if (phase !== 'prepare') return undefined;

    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !stageEl) {
      phaseRef.current = 'idle';
      setPhase('idle');
      setContentVisible(true);
      return undefined;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ctx = canvas.getContext('2d');
    const isDark = document.documentElement.classList.contains('dark');
    const rgb = isDark ? DARK_RGB : LIGHT_RGB;
    const dir = directionRef.current >= 0 ? 1 : -1;
    const choreo = activeChoreoRef.current;

    // Keep particles cruising at full momentum (no damping!) during the 1-frame layout measure
    let holdFrame = 0;
    let lastHoldTime = performance.now();
    const keepAlive = (now) => {
      const dt = Math.min(0.035, Math.max(0.004, (now - lastHoldTime) / 1000));
      lastHoldTime = now;
      const live = liveParticlesRef.current;
      if (ctx && live.length > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);
        for (let i = 0; i < live.length; i += 1) {
          const p = live[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      holdFrame = requestAnimationFrame(keepAlive);
    };
    holdFrame = requestAnimationFrame(keepAlive);

    const frameId = requestAnimationFrame(() => {
      cancelAnimationFrame(holdFrame);
      const inPoints = sampleSectionTextParticles(stageEl, isDark);
      const live = liveParticlesRef.current;

      const sortedLive = [...live].sort((a, b) => a.x + a.y * 0.35 - (b.x + b.y * 0.35));
      const sortedTargets = [...inPoints].sort((a, b) => a.x + a.y * 0.35 - (b.x + b.y * 0.35));

      const pairCount = Math.max(sortedLive.length, sortedTargets.length);
      const reformMs = 1180;
      const reformSec = reformMs / 1000;
      const morphParticles = [];

      for (let i = 0; i < pairCount; i += 1) {
        const src =
          sortedLive.length > 0
            ? sortedLive[Math.floor((i / Math.max(1, pairCount)) * sortedLive.length)]
            : null;
        const dst = i < sortedTargets.length ? sortedTargets[i] : null;

        // Hermite initial tangent M0 = velocity * duration (clamped so arcs stay graceful inside viewport)
        const rawMx = src ? src.vx * reformSec * 0.85 : 0;
        const rawMy = src ? src.vy * reformSec * 0.85 : 0;
        const maxM = Math.max(vw, vh) * 0.45;
        const mLen = Math.hypot(rawMx, rawMy);
        const mScale = mLen > maxM ? maxM / mLen : 1;

        if (dst) {
          const fromX = src ? src.x : vw * 0.5;
          const fromY = src ? src.y : vh * 0.5;

          morphParticles.push({
            fromX,
            fromY,
            mx: rawMx * mScale,
            my: rawMy * mScale,
            fromAlpha: src ? src.alpha : 0.78,
            toX: dst.x,
            toY: dst.y,
            ny: dst.ny,
            toAlpha: dst.a,
            size: src ? src.size : 0.85 + Math.random() * 1.2,
            seedA: src ? src.seedA : Math.random(),
            seedB: src ? src.seedB : Math.random(),
            // Tiny individual flight-time variance so arrival feels organic, while EVERY particle starts moving at t=0!
            rate: 0.92 + Math.random() * 0.16,
          });
        } else if (src) {
          morphParticles.push({
            fromX: src.x,
            fromY: src.y,
            mx: rawMx * mScale,
            my: rawMy * mScale,
            fromAlpha: src.alpha,
            toX: src.x + rawMx * 0.65 + (Math.random() - 0.5) * 80,
            toY: src.y + rawMy * 0.65 + (Math.random() - 0.5) * 60,
            ny: 0.5,
            toAlpha: 0,
            size: src.size,
            seedA: src.seedA,
            seedB: src.seedB,
            rate: 0.9 + Math.random() * 0.15,
          });
        }
      }

      phaseRef.current = 'aurora-out';
      setPhase('aurora-out');
      onPhaseChange?.('aurora-out');
      const startTime = performance.now();
      let revealedDom = false;

      const renderAuroraOut = (now) => {
        const elapsed = now - startTime;
        const rt = clamp01(elapsed / reformMs);
        const tSec = now * 0.001;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);

        for (let i = 0; i < morphParticles.length; i += 1) {
          const p = morphParticles[i];
          // No start delay -> every particle continues at full velocity on frame 0!
          const u = clamp01(rt * p.rate);
          const u2 = u * u;
          const u3 = u2 * u;

          // Cubic Hermite basis functions: P(0)=from, P'(0)=M0 (exact match!), P(1)=to, P'(1)=0 (smooth landing!)
          const h00 = 2 * u3 - 3 * u2 + 1;
          const h10 = u3 - 2 * u2 + u;
          const h01 = -2 * u3 + 3 * u2;

          const basePx = h00 * p.fromX + h10 * p.mx + h01 * p.toX;
          const basePy = h00 * p.fromY + h10 * p.my + h01 * p.toY;

          const bell = Math.sin(u * Math.PI);
          const curl = fluidCurl(p.fromX, p.fromY, tSec * 1.45);
          const beam = choreo === 'ribbonWind' ? bell * 0.25 : 0;
          const beamY = vh * 0.5 + (p.ny - 0.5) * 32;

          const px = basePx + curl.vx * 28 * bell;
          let py = basePy + curl.vy * 24 * bell;
          py = py * (1 - beam) + beamY * beam;

          const alpha =
            (p.fromAlpha * (1 - u) + p.toAlpha * u) *
            (rt > 0.84 ? 1 - (rt - 0.84) / 0.16 : 1);

          if (alpha > 0.01) {
            ctx.fillStyle = `rgba(${rgb}, ${clamp01(alpha)})`;
            ctx.fillRect(px, py, p.size, p.size);
          }
        }

        if (!revealedDom && rt >= 0.78) {
          revealedDom = true;
          setContentVisible(true);
        }

        if (elapsed < reformMs) {
          rafRef.current = requestAnimationFrame(renderAuroraOut);
        } else {
          setContentVisible(true);
          phaseRef.current = 'idle';
          setPhase('idle');
          onPhaseChange?.('idle');
          liveParticlesRef.current = [];
          requestAnimationFrame(() => {
            ctx.clearRect(0, 0, vw, vh);
            if (pendingKeyRef.current !== renderedKeyRef.current) {
              startAuroraTransition(pendingKeyRef.current);
            }
          });
        }
      };

      rafRef.current = requestAnimationFrame(renderAuroraOut);
    });

    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(holdFrame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={stageRef}
        className={`w-full h-full ${
          contentVisible
            ? 'opacity-100 transition-opacity duration-300'
            : 'opacity-0 transition-none pointer-events-none'
        }`}
      >
        {children(renderedKey)}
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`fixed inset-0 z-40 pointer-events-none ${
          phase !== 'idle' ? 'opacity-100' : 'opacity-0 transition-opacity duration-300'
        }`}
      />
    </div>
  );
}
