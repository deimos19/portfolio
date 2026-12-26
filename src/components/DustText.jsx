import React, { useEffect, useRef, useState } from 'react';
import { fluidCurl, clamp01, easeInOutCubic } from '../utils/dustEngine';

const DEFAULT_PHRASES = ["I'M", 'AND I DO'];
const DARK_RGB = '224, 234, 255';
const LIGHT_RGB = '14, 16, 22';

/**
 * Renders text where the EXACT SAME particles burst out of the current phrase,
 * sweep continuously across a wide curl-noise ribbon, and combine smoothly into
 * the next phrase with zero transition gap.
 */
export default function DustText({
  phrases = DEFAULT_PHRASES,
  targetIndex,
  holdMs = 2800,
  dissolveMs = 1350,
  reformMs = 1350,
  useGradient = false,
  preserveLayout = false,
  className = '',
}) {
  const isControlled = typeof targetIndex === 'number';
  const [internalIndex, setInternalIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(isControlled ? targetIndex : 0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [boxWidth, setBoxWidth] = useState(null);

  const measureRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const prevControlledRef = useRef(isControlled ? targetIndex : 0);

  const runTransition = (fromIdx, toIdx, onDone) => {
    if (!measureRef.current || !canvasRef.current) {
      setDisplayIndex(toIdx);
      onDone?.();
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayIndex(toIdx);
      onDone?.();
      return;
    }

    const rect = measureRef.current.getBoundingClientRect();
    const computed = window.getComputedStyle(measureRef.current);
    const fontSize = parseFloat(computed.fontSize) || 11;
    const isDisplay = fontSize > 60;
    const sampleStep = isDisplay ? Math.max(2, Math.round(fontSize / 105)) : 1;
    const boxHeight = Math.max(12, rect.height || measureRef.current.offsetHeight || fontSize);
    const isDark = document.documentElement.classList.contains('dark');
    const rgb = isDark ? DARK_RGB : LIGHT_RGB;

    const samplePhrase = (phrase) => {
      if (!phrase) {
        return { particles: [], width: 0, height: boxHeight };
      }

      const fontFamily = computed.fontFamily || 'Inter, sans-serif';
      const fontWeight = computed.fontWeight || '500';
      const letterSpacingRaw = computed.letterSpacing;
      const letterSpacing =
        letterSpacingRaw && letterSpacingRaw !== 'normal'
          ? parseFloat(letterSpacingRaw)
          : isDisplay
            ? 0
            : fontSize * 0.38;

      const offscreen = document.createElement('canvas');
      const octx = offscreen.getContext('2d', { willReadFrequently: true });
      const font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      octx.font = font;

      const chars = Array.from(phrase);
      let totalWidth = 0;
      const charPositions = chars.map((ch, idx) => {
        const x = totalWidth;
        const w = octx.measureText(ch).width;
        totalWidth += w + (idx < chars.length - 1 ? letterSpacing : 0);
        return { ch, x };
      });

      const metrics = octx.measureText(phrase);
      const fontAscent = metrics.fontBoundingBoxAscent ?? fontSize * 0.85;
      const fontDescent = metrics.fontBoundingBoxDescent ?? fontSize * 0.22;
      const halfLeading = (boxHeight - (fontAscent + fontDescent)) / 2;
      const cssBaselineY = halfLeading + fontAscent;

      const extraY = Math.ceil(fontSize * 0.35);
      const sampleScale = isDisplay ? 1 : 2;
      const canvasW = Math.max(10, Math.ceil((totalWidth + 16) * sampleScale));
      const canvasH = Math.max(10, Math.ceil((boxHeight + extraY * 2) * sampleScale));

      offscreen.width = canvasW;
      offscreen.height = canvasH;

      octx.scale(sampleScale, sampleScale);
      octx.font = font;
      octx.textBaseline = 'alphabetic';

      const drawBaselineY = cssBaselineY + extraY;

      if (useGradient) {
        const actualAscent = metrics.actualBoundingBoxAscent || fontSize * 0.72;
        const actualDescent = metrics.actualBoundingBoxDescent || 0;
        const grad = octx.createLinearGradient(
          0,
          drawBaselineY - actualAscent,
          0,
          drawBaselineY + actualDescent
        );
        grad.addColorStop(0, isDark ? 'rgba(224, 234, 255, 0.94)' : 'rgba(14, 16, 22, 0.96)');
        grad.addColorStop(1, isDark ? 'rgba(224, 234, 255, 0.35)' : 'rgba(14, 16, 22, 0.35)');
        octx.fillStyle = grad;
      } else {
        octx.fillStyle = isDark ? 'rgba(224, 234, 255, 0.9)' : 'rgba(14, 16, 22, 0.9)';
      }

      charPositions.forEach(({ ch, x }) => {
        octx.fillText(ch, x, drawBaselineY);
      });

      const imgData = octx.getImageData(0, 0, canvasW, canvasH).data;
      const particles = [];
      const safeWidth = Math.max(1, totalWidth);
      const pxStep = sampleStep * sampleScale;

      for (let py = 0; py < canvasH; py += pxStep) {
        for (let px = 0; px < canvasW; px += pxStep) {
          const idx = (py * canvasW + px) * 4;
          const alpha = imgData[idx + 3];
          if (alpha > 20) {
            const x = px / sampleScale;
            const y = py / sampleScale - extraY;
            const normX = clamp01(x / safeWidth);
            particles.push({
              x,
              y,
              nx: normX,
              alpha: alpha / 255,
            });
          }
        }
      }

      return { particles, width: totalWidth, height: boxHeight };
    };

    const outSample = samplePhrase(phrases[fromIdx]);
    const inSample = samplePhrase(phrases[toIdx]);

    const padLeft = isDisplay ? 120 : 95;
    const padRight = isDisplay ? 260 : 220;
    const padY = isDisplay ? 120 : 75;
    const logicalW = Math.max(outSample.width, inSample.width, 40) + padLeft + padRight;
    const logicalH = Math.max(outSample.height, inSample.height) + padY * 2;

    const canvas = canvasRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(logicalW * dpr);
    canvas.height = Math.ceil(logicalH * dpr);
    canvas.style.width = `${logicalW}px`;
    canvas.style.height = `${logicalH}px`;
    canvas.style.left = `-${padLeft}px`;
    canvas.style.top = `-${padY}px`;

    const ctx = canvas.getContext('2d');
    if (!preserveLayout && phrases[fromIdx] && phrases[toIdx]) {
      setBoxWidth(Math.ceil(outSample.width));
    }

    // Build ONE unified continuous particle array pairing outgoing -> mid-arc -> incoming
    const outPts = [...outSample.particles].sort((a, b) => a.x - b.x);
    const inPts = [...inSample.particles].sort((a, b) => a.x - b.x);
    const count = Math.max(outPts.length, inPts.length);
    const speedBoost = isDisplay ? 2.2 : 1.25;
    const unified = [];

    for (let i = 0; i < count; i += 1) {
      const src =
        outPts.length > 0
          ? outPts[Math.floor((i / Math.max(1, count)) * outPts.length)]
          : { x: 0, y: boxHeight * 0.5, nx: 0.5, alpha: 0 };
      const dst =
        inPts.length > 0
          ? inPts[i < inPts.length ? i : Math.floor(Math.random() * inPts.length)]
          : null;

      const isExcess = !dst || i >= inPts.length;
      const toX = dst ? dst.x : src.x + 120 * speedBoost;
      const toY = dst ? dst.y : src.y + (Math.random() - 0.5) * 60;
      const arcOffsetX = (55 + Math.random() * 110) * speedBoost;
      const arcOffsetY = (Math.random() - 0.5) * 70 * speedBoost;

      unified.push({
        fromX: src.x,
        fromY: src.y,
        toX,
        toY,
        midX: (src.x + toX) * 0.5 + arcOffsetX,
        midY: (src.y + toY) * 0.5 + arcOffsetY,
        fromAlpha: src.alpha,
        toAlpha: isExcess ? 0 : dst.alpha,
        size: 0.85 + Math.random() * 1.2,
        delay: src.nx * 0.24 + Math.random() * 0.08,
      });
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);
    for (let i = 0; i < unified.length; i += 1) {
      const p = unified[i];
      if (p.fromAlpha > 0.01) {
        ctx.fillStyle = `rgba(${rgb}, ${p.fromAlpha})`;
        ctx.fillRect(padLeft + p.fromX, padY + p.fromY, p.size, p.size);
      }
    }

    setIsAnimating(true);

    const totalMs = Math.max(1200, (dissolveMs + reformMs) * 0.72);
    const widthSwitchMs = totalMs * 0.48;
    let switchedIndex = false;
    const startTime = performance.now();

    const renderFrame = (now) => {
      const elapsed = now - startTime;
      const t = clamp01(elapsed / totalMs);
      const tSec = now * 0.001;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalW, logicalH);

      for (let i = 0; i < unified.length; i += 1) {
        const p = unified[i];
        const lp = clamp01((t - p.delay) / (1 - p.delay));
        const ease = easeInOutCubic(lp);
        const bell = Math.sin(ease * Math.PI);
        const curl = fluidCurl(p.fromX, p.fromY, tSec * 1.7, 0.015);

        // Quadratic Bezier through (midX, midY) so particles burst wide & combine seamlessly
        const omt = 1 - ease;
        const bx = omt * omt * p.fromX + 2 * omt * ease * p.midX + ease * ease * p.toX;
        const by = omt * omt * p.fromY + 2 * omt * ease * p.midY + ease * ease * p.toY;

        const px = padLeft + bx + curl.vx * 18 * bell;
        const py = padY + by + curl.vy * 14 * bell;
        const alpha = p.fromAlpha * (1 - ease) + p.toAlpha * ease;

        if (alpha > 0.01) {
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.fillRect(px, py, p.size, p.size);
        }
      }

      if (!switchedIndex && elapsed >= widthSwitchMs) {
        switchedIndex = true;
        setDisplayIndex(toIdx);
        if (!preserveLayout && phrases[fromIdx] && phrases[toIdx]) {
          setBoxWidth(Math.ceil(inSample.width));
        }
      }

      if (elapsed < totalMs) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        setIsAnimating(false);
        requestAnimationFrame(() => {
          ctx.clearRect(0, 0, logicalW, logicalH);
          onDone?.();
        });
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);
  };

  useEffect(() => {
    if (!isControlled) return undefined;
    if (targetIndex === prevControlledRef.current) return undefined;

    const fromIdx = prevControlledRef.current;
    prevControlledRef.current = targetIndex;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    runTransition(fromIdx, targetIndex);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetIndex, isControlled]);

  useEffect(() => {
    if (isControlled) return undefined;
    let cancelled = false;

    const scheduleNext = (currIdx) => {
      if (cancelled) return;
      timerRef.current = setTimeout(() => {
        if (cancelled) return;
        const nextIdx = (currIdx + 1) % phrases.length;
        setInternalIndex(nextIdx);
        runTransition(currIdx, nextIdx, () => {
          if (!cancelled) scheduleNext(nextIdx);
        });
      }, holdMs);
    };

    scheduleNext(internalIndex);

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isControlled]);

  const currentText = phrases[displayIndex];
  const fallbackMeasureText = preserveLayout && !currentText ? phrases[0] : currentText;
  const domVisible = Boolean(currentText) && !isAnimating;

  return (
    <span
      className="relative inline-flex items-baseline transition-[width] duration-700 ease-out"
      style={boxWidth ? { width: `${boxWidth}px` } : undefined}
    >
      <span
        ref={measureRef}
        className={`${className} whitespace-nowrap`}
        style={{ opacity: domVisible ? 1 : 0 }}
        aria-hidden={!currentText}
      >
        {fallbackMeasureText}
      </span>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute ${
          isAnimating ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  );
}
