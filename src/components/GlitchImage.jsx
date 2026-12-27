import React, { useCallback, useEffect, useRef, useState } from 'react';
import { transmissionAudio } from '../utils/transmissionAudio';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function buildCorruptFrame() {
  const sliceCount = 11;
  const bandSpan = 96 / sliceCount;
  const slices = [];

  for (let i = 0; i < sliceCount; i += 1) {
    const top = Math.max(1, Math.min(97, +(2 + i * bandSpan + rand(0, bandSpan * 0.72)).toFixed(2)));
    const height = +rand(0.85, 2.2).toFixed(2);
    const bottom = Math.max(0, +(100 - (top + height)).toFixed(2));
    const shiftX = Math.round(rand(-11, 11)) || 5;
    slices.push({
      clipPath: `inset(${top}% 0 ${bottom}% 0)`,
      transform: `translateX(${shiftX}px)`,
      filter:
        i % 3 === 0
          ? 'contrast(1.45) drop-shadow(-1.5px 0 rgba(56,189,248,0.85))'
          : i % 3 === 1
            ? 'contrast(1.4) drop-shadow(1.5px 0 rgba(251,113,133,0.8))'
            : 'contrast(1.35) brightness(1.1)',
    });
  }

  const bars = Array.from({ length: 7 }, (_, i) => {
    const band = 94 / 7;
    return {
      top: `${Math.round(3 + i * band + rand(0, band * 0.75))}%`,
      height: '1px',
      left: `${Math.round(rand(2, 68))}%`,
      width: `${Math.round(rand(12, 42))}%`,
      opacity: rand(0.45, 0.85),
    };
  });

  return {
    baseTransform: `translate(${rand(-1.2, 1.2).toFixed(1)}px, 0)`,
    baseFilter: 'contrast(1.08)',
    slices,
    bars,
  };
}

/**
 * Renders a portrait image with fine, razor-thin horizontal glitch lines
 * distributed across the entire frame, plus subtle scanlines.
 */
export default function GlitchImage({
  src,
  alt,
  className = '',
  intervalMs = 2400,
  initialDelayMs = 450,
}) {
  const [corruptFrame, setCorruptFrame] = useState(null);
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const triggerGlitch = useCallback(
    (intense = false) => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      clearTimers();

      const steps = intense ? 8 : 6;
      let elapsed = 0;

      for (let i = 0; i < steps; i += 1) {
        const stepDelay = elapsed;
        timersRef.current.push(
          setTimeout(() => {
            setCorruptFrame(buildCorruptFrame());
          }, stepDelay)
        );
        elapsed += Math.round(rand(45, 78));
      }

      // Brief clean pause then optional micro aftershock
      timersRef.current.push(
        setTimeout(() => {
          setCorruptFrame(null);
        }, elapsed)
      );

      if (intense || Math.random() < 0.55) {
        const afterStart = elapsed + 75;
        timersRef.current.push(
          setTimeout(() => {
            setCorruptFrame(buildCorruptFrame());
          }, afterStart)
        );
        timersRef.current.push(
          setTimeout(() => {
            setCorruptFrame(buildCorruptFrame());
          }, afterStart + 55)
        );
        timersRef.current.push(
          setTimeout(() => {
            setCorruptFrame(null);
          }, afterStart + 125)
        );
      }
    },
    [clearTimers]
  );

  useEffect(() => {
    let intervalId = null;
    const startTimer = setTimeout(() => {
      triggerGlitch(true);
      intervalId = setInterval(() => {
        if (Math.random() < 0.88) {
          triggerGlitch(Math.random() < 0.35);
        }
      }, intervalMs);
    }, initialDelayMs);

    return () => {
      clearTimeout(startTimer);
      if (intervalId) clearInterval(intervalId);
      clearTimers();
    };
  }, [intervalMs, initialDelayMs, triggerGlitch, clearTimers]);

  const handleInteract = useCallback(() => {
    triggerGlitch(true);
    transmissionAudio.playGlitchSound();
  }, [triggerGlitch]);

  return (
    <div
      onMouseEnter={handleInteract}
      onClick={handleInteract}
      className={`relative overflow-hidden select-none ${className}`}
    >
      {/* Base portrait */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={
          corruptFrame
            ? {
                transform: corruptFrame.baseTransform,
                filter: corruptFrame.baseFilter,
              }
            : undefined
        }
        className="w-full h-full object-cover object-top"
      />

      {corruptFrame && (
        <>
          {/* Razor-thin horizontal glitch slices across the full image */}
          {corruptFrame.slices.map((slice, idx) => (
            <img
              key={idx}
              src={src}
              alt=""
              aria-hidden="true"
              draggable={false}
              style={{
                clipPath: slice.clipPath,
                transform: slice.transform,
                filter: slice.filter,
              }}
              className="dp-glitch-slice"
            />
          ))}

          {/* Fine 1px horizontal signal hairlines across the portrait */}
          {corruptFrame.bars.map((bar, idx) => (
            <div
              key={idx}
              aria-hidden="true"
              style={{
                top: bar.top,
                height: bar.height,
                left: bar.left,
                width: bar.width,
                opacity: bar.opacity,
              }}
              className="pointer-events-none absolute bg-[#e0eaff] mix-blend-difference"
            />
          ))}
        </>
      )}

      {/* Subtle atmospheric CRT scanlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dp-scanlines"
      />
    </div>
  );
}
