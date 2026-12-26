import React, { useEffect, useState } from 'react';

const STATUS_LINES = [
  { label: '> initializing core systems', badge: '[ok]' },
  { label: '> establishing connection', badge: '[ok]' },
  { label: '> fetching location data', badge: '[ok]' },
  { label: '> scanning cosmic environment', badge: '[ok]' },
  { label: '> loading nebula assets', badge: '[ok]' },
  { label: '> rendering visual interface', badge: '[ok]' },
  { label: '> synchronizing modules', badge: '[ok]' },
  { label: '> system ready', badge: '[online]' },
];

const FOOTER_LINES = [
  '  all systems operational.',
  '  welcome to my portfolio.',
];

const SPINNER = ['|', '/', '-', '\\'];
const LABEL_COL_WIDTH = 34;

function padLabel(text) {
  return text.padEnd(LABEL_COL_WIDTH, ' ');
}

export default function BootStatusLog({ visible = true }) {
  const [completedLines, setCompletedLines] = useState([]);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [loadingTick, setLoadingTick] = useState(-1); // -1 = typing, >=0 = spinning loader
  const [footerIdx, setFooterIdx] = useState(-1); // -1 = not started, 0/1 = typing footer, 2 = done
  const [footerChars, setFooterChars] = useState(0);
  const [footerDone, setFooterDone] = useState([]);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      setCompletedLines(
        STATUS_LINES.map((item) => ({
          text: `${padLabel(item.label)}${item.badge}`,
          isOnline: item.badge === '[online]',
        }))
      );
      setActiveLineIdx(STATUS_LINES.length);
      setFooterIdx(FOOTER_LINES.length);
      setFooterDone(FOOTER_LINES);
      return undefined;
    }

    let cancelled = false;
    let timer = null;

    const runStep = (lineIdx, charCount, spinTick, fIdx, fChars) => {
      if (cancelled) return;

      // Phase A: Typing the 8 status lines
      if (lineIdx < STATUS_LINES.length) {
        const item = STATUS_LINES[lineIdx];
        if (charCount < item.label.length) {
          timer = setTimeout(() => {
            if (cancelled) return;
            setActiveLineIdx(lineIdx);
            setTypedChars(charCount + 1);
            setLoadingTick(-1);
            runStep(lineIdx, charCount + 1, -1, fIdx, fChars);
          }, 16);
          return;
        }

        // Loading spinner ticks before [ok] / [online]
        if (spinTick < 4) {
          timer = setTimeout(() => {
            if (cancelled) return;
            setLoadingTick(spinTick + 1);
            runStep(lineIdx, charCount, spinTick + 1, fIdx, fChars);
          }, 55);
          return;
        }

        // Commit line with [ok] or [online]
        timer = setTimeout(() => {
          if (cancelled) return;
          setCompletedLines((prev) => [
            ...prev,
            {
              text: `${padLabel(item.label)}${item.badge}`,
              isOnline: item.badge === '[online]',
            },
          ]);
          const nextIdx = lineIdx + 1;
          setActiveLineIdx(nextIdx);
          setTypedChars(0);
          setLoadingTick(-1);
          runStep(nextIdx, 0, -1, nextIdx >= STATUS_LINES.length ? 0 : -1, 0);
        }, 70);
        return;
      }

      // Phase B: Typing footer lines
      if (fIdx >= 0 && fIdx < FOOTER_LINES.length) {
        const line = FOOTER_LINES[fIdx];
        if (fChars === 0) {
          setFooterIdx(fIdx);
        }
        if (fChars < line.length) {
          timer = setTimeout(() => {
            if (cancelled) return;
            setFooterIdx(fIdx);
            setFooterChars(fChars + 1);
            runStep(lineIdx, 0, -1, fIdx, fChars + 1);
          }, 22);
          return;
        }

        timer = setTimeout(() => {
          if (cancelled) return;
          setFooterDone((prev) => [...prev, line]);
          const nextF = fIdx + 1;
          setFooterIdx(nextF);
          setFooterChars(0);
          runStep(lineIdx, 0, -1, nextF, 0);
        }, 160);
      }
    };

    timer = setTimeout(() => {
      runStep(0, 0, -1, -1, 0);
    }, 220);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  const currentStatusItem =
    activeLineIdx < STATUS_LINES.length ? STATUS_LINES[activeLineIdx] : null;
  const currentFooterLine =
    footerIdx >= 0 && footerIdx < FOOTER_LINES.length ? FOOTER_LINES[footerIdx] : null;

  return (
    <div
      aria-hidden="true"
      className="font-mono-ui pointer-events-none select-none fixed top-4 left-4 sm:top-7 sm:left-9 lg:left-12 z-[105] text-[9px] sm:text-[10.5px] leading-[1.55] tracking-[0.02em] text-[#e0eaff]/55 whitespace-pre"
    >
      {completedLines.map((line, i) => (
        <div key={i} className={line.isOnline ? 'text-[#e0eaff]/85' : ''}>
          {line.text}
        </div>
      ))}

      {currentStatusItem && (
        <div className="text-[#e0eaff]/80">
          {loadingTick >= 0
            ? `${padLabel(currentStatusItem.label)}[${SPINNER[loadingTick % SPINNER.length]}]`
            : `${currentStatusItem.label.slice(0, typedChars)}_`}
        </div>
      )}

      {footerDone.length > 0 || currentFooterLine ? <div className="h-2" /> : null}

      {footerDone.map((line, i) => (
        <div key={i} className="text-[#e0eaff]/72">
          {line}
        </div>
      ))}

      {currentFooterLine && (
        <div className="text-[#e0eaff]/82">
          {`${currentFooterLine.slice(0, footerChars)}_`}
        </div>
      )}
    </div>
  );
}
