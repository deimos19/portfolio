import React, { useEffect, useState } from 'react';

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789_.-/\\|<>+*';

/**
 * Radio-static character-scramble decode effect matching uixmat.dev.
 */
export default function ScrambleText({
  text,
  delay = 0,
  duration = 720,
  flicker = false,
  className = '',
  style = {},
  as: Tag = 'span',
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setDisplay(text);
      return undefined;
    }

    let rafId = null;
    let delayTimer = null;
    const chars = Array.from(text);

    const runScramble = () => {
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const settledCount = Math.floor(progress * chars.length);

        let out = '';
        for (let i = 0; i < chars.length; i += 1) {
          const ch = chars[i];
          if (ch === ' ' || ch === '·' || ch === '\n') {
            out += ch;
          } else if (i < settledCount) {
            out += ch;
          } else if (i < settledCount + 4) {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          } else if (progress < 0.25) {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          } else {
            out +=
              Math.random() < 0.45
                ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
                : ' ';
          }
        }
        setDisplay(out);

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(text);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    if (delay > 0) {
      setDisplay(
        chars
          .map((c) =>
            c === ' ' || c === '·'
              ? c
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )
          .join('')
      );
      delayTimer = setTimeout(runScramble, delay);
    } else {
      runScramble();
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [text, delay, duration]);

  useEffect(() => {
    if (!flicker) return undefined;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return undefined;

    const interval = setInterval(() => {
      if (Math.random() > 0.65) return;
      const chars = Array.from(text);
      const idx = Math.floor(Math.random() * Math.max(1, chars.length - 3));
      const copy = [...chars];
      for (let j = idx; j < Math.min(chars.length, idx + 3); j += 1) {
        if (copy[j] !== ' ' && copy[j] !== '·') {
          copy[j] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(copy.join(''));
      setTimeout(() => setDisplay(text), 95);
    }, 4200);

    return () => clearInterval(interval);
  }, [text, flicker]);

  return (
    <Tag className={className} style={style}>
      {display}
    </Tag>
  );
}
