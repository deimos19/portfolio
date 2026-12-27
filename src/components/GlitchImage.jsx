import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Renders a portrait image with periodic & hover-triggered horizontal-slice
 * radio-signal glitch bursts and subtle CRT scanlines.
 */
export default function GlitchImage({
  src,
  alt,
  className = '',
  intervalMs = 3600,
  initialDelayMs = 600,
}) {
  const [glitching, setGlitching] = useState(false);
  const timersRef = useRef([]);

  const triggerGlitch = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];

    setGlitching(true);
    const t1 = setTimeout(() => {
      setGlitching(false);
    }, 340);
    timersRef.current.push(t1);
  }, []);

  useEffect(() => {
    let intervalId = null;
    const startTimer = setTimeout(() => {
      triggerGlitch();
      intervalId = setInterval(() => {
        if (Math.random() < 0.82) {
          triggerGlitch();
        }
      }, intervalMs);
    }, initialDelayMs);

    return () => {
      clearTimeout(startTimer);
      if (intervalId) clearInterval(intervalId);
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, [intervalMs, initialDelayMs, triggerGlitch]);

  return (
    <div
      onMouseEnter={triggerGlitch}
      onClick={triggerGlitch}
      className={`relative overflow-hidden select-none ${className}`}
    >
      {/* Base portrait */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={`w-full h-full object-cover object-top transition-transform ${
          glitching ? 'dp-glitch-base' : ''
        }`}
      />

      {/* Glitch tear slices */}
      {glitching && (
        <>
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="dp-glitch-slice dp-glitch-slice-top"
          />
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="dp-glitch-slice dp-glitch-slice-mid"
          />
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="dp-glitch-slice dp-glitch-slice-bottom"
          />
          <div aria-hidden="true" className="dp-glitch-flash" />
        </>
      )}

      {/* Subtle atmospheric scanlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dp-scanlines"
      />
    </div>
  );
}
