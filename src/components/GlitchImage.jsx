import React, { useCallback, useEffect, useRef, useState } from 'react';
import { transmissionAudio } from '../utils/transmissionAudio';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function buildCorruptFrame() {
  const sliceCount = 5;
  const slices = [];
  for (let i = 0; i < sliceCount; i += 1) {
    const top = Math.round(rand(2, 82));
    const height = Math.round(rand(5, 18));
    const bottom = Math.max(0, 100 - (top + height));
    const shiftX = Math.round(rand(-16, 16));
    const shiftY = Math.round(rand(-3, 3));
    const invert = Math.random() < 0.28;
    slices.push({
      clipPath: `inset(${top}% 0 ${bottom}% 0)`,
      transform: `translate(${shiftX}px, ${shiftY}px) scaleX(${rand(0.96, 1.07).toFixed(2)})`,
      filter: invert
        ? 'invert(1) contrast(1.8) brightness(1.15)'
        : i % 2 === 0
          ? 'contrast(2) brightness(1.28) drop-shadow(-3px 0 rgba(56,189,248,0.95))'
          : 'contrast(1.85) brightness(1.1) drop-shadow(3px 0 rgba(251,113,133,0.9))',
    });
  }

  const bars = Array.from({ length: 3 }, () => ({
    top: `${Math.round(rand(5, 92))}%`,
    height: `${Math.round(rand(2, 7))}px`,
    left: `${Math.round(rand(0, 35))}%`,
    width: `${Math.round(rand(35, 95))}%`,
    opacity: rand(0.45, 0.92),
  }));

  return {
    baseTransform: `translate(${Math.round(rand(-5, 5))}px, ${Math.round(rand(-4, 4))}px) skewX(${rand(-8, 8).toFixed(1)}deg) scale(${rand(1.02, 1.08).toFixed(2)})`,
    baseFilter:
      Math.random() < 0.22
        ? 'invert(0.92) contrast(1.9) brightness(1.1)'
        : `contrast(${rand(1.35, 2.0).toFixed(2)}) brightness(${rand(0.82, 1.25).toFixed(2)})`,
    cyanTransform: `translate(${Math.round(rand(-11, -5))}px, ${Math.round(rand(-2, 2))}px)`,
    redTransform: `translate(${Math.round(rand(5, 11))}px, ${Math.round(rand(-2, 2))}px)`,
    slices,
    bars,
  };
}

/**
 * Renders a portrait image with intense multi-frame shear slices,
 * RGB chromatic split, negative inversion flashes, and static tear bars.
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

  const handleMouseEnter = useCallback(() => {
    triggerGlitch(true);
    transmissionAudio.playGlitchSound();
  }, [triggerGlitch]);

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onClick={() => triggerGlitch(true)}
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
          {/* Cyan chromatic ghost channel */}
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              transform: corruptFrame.cyanTransform,
              filter: 'contrast(1.6) drop-shadow(-3px 0 #38bdf8)',
            }}
            className="dp-glitch-slice opacity-55 mix-blend-screen"
          />

          {/* Crimson chromatic ghost channel */}
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              transform: corruptFrame.redTransform,
              filter: 'contrast(1.6) drop-shadow(3px 0 #fb7185)',
            }}
            className="dp-glitch-slice opacity-55 mix-blend-screen"
          />

          {/* Hard horizontal displaced & inverted shear slices */}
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

          {/* Digital signal tear / white noise static bars */}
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

          {/* High-frequency noise flicker overlay */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 dp-glitch-noise" />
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
