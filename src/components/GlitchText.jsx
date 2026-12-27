import React, { useEffect, useState, useCallback, useRef } from 'react';
import { transmissionAudio } from '../utils/transmissionAudio';

const GLITCH_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_/<>|';

/**
 * Subtle radio-signal glitch effect for bold headline & emphasis words.
 * Uses aria-hidden slice overlays so layout width and DustStage/DustCardReveal
 * sampling remain exact with zero shift.
 */
export default function GlitchText({
  text,
  className = '',
  intervalMs = 3800,
  initialDelayMs = 900,
  as: Tag = 'span',
}) {
  const [glitching, setGlitching] = useState(false);
  const [corrupted, setCorrupted] = useState(text);
  const timersRef = useRef([]);

  useEffect(() => {
    setCorrupted(text);
    setGlitching(false);
  }, [text]);

  const triggerGlitch = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const chars = Array.from(text);
    const makeCorrupt = () => {
      const copy = [...chars];
      const count = Math.min(2, Math.max(1, Math.floor(chars.length / 5)));
      for (let k = 0; k < count; k += 1) {
        const idx = Math.floor(Math.random() * chars.length);
        if (copy[idx] && copy[idx] !== ' ') {
          copy[idx] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        }
      }
      return copy.join('');
    };

    setGlitching(true);
    setCorrupted(makeCorrupt());

    const t1 = setTimeout(() => setCorrupted(makeCorrupt()), 65);
    const t2 = setTimeout(() => setCorrupted(text), 140);
    const t3 = setTimeout(() => {
      setGlitching(false);
      setCorrupted(text);
    }, 240);

    timersRef.current.push(t1, t2, t3);
  }, [text]);

  useEffect(() => {
    let intervalId = null;
    const startTimer = setTimeout(() => {
      triggerGlitch();
      intervalId = setInterval(() => {
        if (Math.random() < 0.78) {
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

  const handleMouseEnter = useCallback(() => {
    triggerGlitch();
    transmissionAudio.playGlitchSound();
  }, [triggerGlitch]);

  return (
    <Tag
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
    >
      <span className={glitching ? 'glitch-base-active' : ''}>{text}</span>

      {glitching && (
        <>
          <span aria-hidden="true" className="glitch-slice glitch-slice-top">
            {corrupted}
          </span>
          <span aria-hidden="true" className="glitch-slice glitch-slice-bottom">
            {corrupted}
          </span>
        </>
      )}
    </Tag>
  );
}
