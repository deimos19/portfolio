import React, { useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { transmissionAudio } from '../utils/transmissionAudio';

export default function LightModeWarning({ soundOn = false }) {
  const { theme, setTheme } = useTheme();
  const [hovered, setHovered] = useState(false);
  const closeTimerRef = useRef(null);

  if (theme !== 'light') return null;

  const handleEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setHovered(true);
  };

  const handleLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, 140);
  };

  const handleAbort = () => {
    setHovered(false);
    setTheme('dark');
    if (soundOn) transmissionAudio.playSignalBeep(420, 0.05);
  };

  return (
    <div
      className="relative inline-flex items-center pointer-events-auto"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {/* Hover Popover positioned to the TOP of the warning symbol */}
      {hovered && (
        <div
          role="tooltip"
          className="absolute bottom-full left-0 pb-3 z-[80]"
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
        >
          <div
            className="smoked-glass rounded-xl w-[270px] sm:w-[290px] p-3.5 border border-red-500/35 shadow-[0_18px_45px_rgba(11,11,14,0.16)] backdrop-blur-xl"
            style={{
              background:
                'linear-gradient(145deg, rgba(255, 255, 255, 0.86) 0%, rgba(244, 244, 248, 0.74) 100%)',
            }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 orbital-warning-blink shrink-0" />
              <span className="font-mono-ui text-[10px] font-bold tracking-[0.14em] text-red-600 uppercase">
                warning: brightness overload
              </span>
            </div>

            <p className="font-mono-ui text-[10.5px] leading-relaxed text-[#0b0b0d]/75 mb-3">
              Stellar illumination active. Atmospheric darkness disrupted.
            </p>

            <button
              type="button"
              onClick={handleAbort}
              className="w-full py-1.5 px-3 rounded-lg font-mono-ui text-[11px] font-bold tracking-[0.08em] text-red-600 bg-red-500/[0.1] hover:bg-red-500/[0.18] border border-red-500/35 transition-colors cursor-pointer"
            >
              [ abort illumination ]
            </button>
          </div>
        </div>
      )}

      {/* Blinking Red Warning Trigger */}
      <button
        type="button"
        onClick={() => setHovered((prev) => !prev)}
        onFocus={handleEnter}
        aria-label="Brightness overload warning — hover for options"
        className="w-8 h-8 rounded-lg border border-red-500/40 bg-white/75 hover:bg-red-500/[0.08] hover:border-red-500/70 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
      >
        <AlertTriangle className="w-4 h-4 text-red-500 orbital-warning-blink drop-shadow-[0_0_6px_rgba(239,68,68,0.5)]" />
      </button>
    </div>
  );
}
