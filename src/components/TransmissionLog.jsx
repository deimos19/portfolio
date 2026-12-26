import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';

const TRANSMISSION_LINES = [
  { text: 'incoming transmission', gapAfter: true, bright: true },
  { text: 'connection established.' },
  { text: 'unknown explorer detected.' },
  { text: 'establishing communication channel...' },
  { text: 'identity: visitor_001' },
  { text: 'access level: guest' },
  { text: 'status: authenticated', bright: true },
  { text: '[controls enabled]', bright: true },
];

export default function TransmissionLog({
  visible = true,
  phase = 'gate',
  onNext,
  onPrev,
  onSkip,
  onHoverChange,
}) {
  const [doneLines, setDoneLines] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      setDoneLines(TRANSMISSION_LINES);
      setActiveIdx(TRANSMISSION_LINES.length);
      setControlsVisible(true);
      return undefined;
    }

    let cancelled = false;
    let timer = null;

    const typeNext = (idx, chars) => {
      if (cancelled) return;
      if (idx >= TRANSMISSION_LINES.length) {
        setControlsVisible(true);
        return;
      }

      const item = TRANSMISSION_LINES[idx];
      if (chars < item.text.length) {
        timer = setTimeout(() => {
          if (cancelled) return;
          setActiveIdx(idx);
          setTypedChars(chars + 1);
          typeNext(idx, chars + 1);
        }, 15);
        return;
      }

      timer = setTimeout(() => {
        if (cancelled) return;
        setDoneLines((prev) => [...prev, item]);
        const nextIdx = idx + 1;
        setActiveIdx(nextIdx);
        setTypedChars(0);
        typeNext(nextIdx, 0);
      }, item.gapAfter ? 180 : 85);
    };

    timer = setTimeout(() => {
      typeNext(0, 0);
    }, 350);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  const activeItem =
    activeIdx < TRANSMISSION_LINES.length ? TRANSMISSION_LINES[activeIdx] : null;

  return (
    <>
      {/* Bottom-Left: Warning System Status */}
      <div
        className="pointer-events-none select-none fixed bottom-5 sm:bottom-7 left-4 sm:left-9 lg:left-12 z-[105] flex items-center gap-2 font-mono-ui text-[9.5px] sm:text-[10.5px] tracking-[0.04em] text-[#e0eaff]/65"
        aria-live="polite"
      >
        <AlertTriangle
          size={12}
          strokeWidth={1.8}
          className="text-red-400/90 orbital-warning-blink shrink-0"
        />
        <span>warning system status:</span>
        <span className="text-[#e0eaff]/90">active</span>
      </div>

      {/* Bottom-Right: Transmission Readout + Control Panel in exact home page position */}
      <div className="fixed bottom-5 sm:bottom-7 right-4 sm:right-9 lg:right-12 z-[105] flex flex-col items-end gap-3.5">
        {/* Typing Transmission Log */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none font-mono-ui text-[9px] sm:text-[10.5px] leading-[1.55] tracking-[0.02em] text-right text-[#e0eaff]/55 whitespace-pre"
        >
          {doneLines.map((item, i) => (
            <React.Fragment key={i}>
              <div className={item.bright ? 'text-[#e0eaff]/85' : ''}>{item.text}</div>
              {item.gapAfter && <div className="h-1.5" />}
            </React.Fragment>
          ))}

          {activeItem && (
            <div className="text-[#e0eaff]/82">
              {`${activeItem.text.slice(0, typedChars)}_`}
            </div>
          )}
        </div>

        {/* Control Panel matching home page footer bottom-right [ ← ] tune [ → ] */}
        <div
          className={`flex items-center gap-2.5 transition-opacity duration-500 ${
            controlsVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onMouseEnter={() => onHoverChange?.(true)}
          onMouseLeave={() => onHoverChange?.(false)}
        >
          {phase === 'sequence' && (
            <button
              type="button"
              onClick={onSkip}
              style={{ cursor: 'none' }}
              className="font-mono-ui text-[11px] tracking-[0.08em] text-[#e0eaff]/55 hover:text-white mr-1.5 px-1.5 py-1 transition-colors"
            >
              skip
            </button>
          )}

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous"
            title="Previous"
            style={{ cursor: 'none' }}
            className="w-8 h-8 rounded-lg border border-white/15 bg-white/[0.04] hover:border-white/45 hover:bg-white/10 flex items-center justify-center text-white transition-all duration-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <span className="font-mono-ui text-[11px] text-white/45 px-0.5 select-none">
            tune
          </span>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next"
            title="Next"
            style={{ cursor: 'none' }}
            className="w-8 h-8 rounded-lg border border-white/15 bg-white/[0.04] hover:border-white/45 hover:bg-white/10 flex items-center justify-center text-white transition-all duration-200"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
