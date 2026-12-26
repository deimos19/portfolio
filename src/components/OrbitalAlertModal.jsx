import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import ScrambleText from './ScrambleText';

export default function OrbitalAlertModal({ open, onConfirm, onAbort }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onAbort?.();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onConfirm, onAbort]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="orbital-alert-title"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-transparent"
      onClick={onAbort}
    >
      <div
        className="smoked-glass rounded-2xl w-full max-w-[420px] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.75)] border border-white/20 backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(145deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.03) 55%, rgba(8, 10, 18, 0.55) 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="px-6 py-4 border-b border-black/12 dark:border-white/12 flex items-center justify-center gap-3 bg-red-500/[0.06]">
          <span className="inline-flex items-center justify-center orbital-warning-blink">
            <AlertTriangle className="w-5 h-5 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.75)]" />
          </span>
          <h2
            id="orbital-alert-title"
            className="font-mono-ui text-xs sm:text-[13px] font-bold tracking-[0.2em] text-[#0b0b0d] dark:text-white uppercase"
          >
            <ScrambleText text="ORBITAL SYSTEM ALERT" duration={500} />
          </h2>
          <span className="inline-flex items-center justify-center orbital-warning-blink">
            <AlertTriangle className="w-5 h-5 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.75)]" />
          </span>
        </div>

        {/* Body */}
        <div className="px-6 py-6 sm:px-7 sm:py-7 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/12 border border-red-500/35 mb-5">
            <span className="w-2 h-2 rounded-full bg-red-500 orbital-warning-blink" />
            <span className="font-mono-ui text-[11px] font-bold tracking-[0.14em] text-red-600 dark:text-red-400">
              WARNING: BRIGHTNESS OVERLOAD
            </span>
          </div>

          <p className="font-mono-ui text-xs sm:text-[13px] leading-relaxed text-[#0b0b0d]/85 dark:text-white/85 mb-4">
            Initiating stellar illumination will disrupt the current atmospheric environment.
          </p>

          <p className="font-mono-ui text-xs sm:text-[13px] font-semibold text-[#0b0b0d] dark:text-white mb-7">
            Proceed with illumination?
          </p>

          {/* Actions */}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={onConfirm}
              className="px-5 py-2 rounded-xl font-mono-ui text-xs font-bold tracking-[0.12em] bg-[#0b0b0d] text-white hover:bg-neutral-800 dark:bg-white dark:text-[#0b0b0d] dark:hover:bg-neutral-200 border border-black/20 dark:border-white/25 transition-all cursor-pointer"
            >
              [ CONFIRM ]
            </button>
            <button
              type="button"
              onClick={onAbort}
              className="px-5 py-2 rounded-xl font-mono-ui text-xs font-bold tracking-[0.12em] text-red-600 dark:text-red-400 bg-red-500/[0.08] hover:bg-red-500/[0.16] border border-red-500/35 transition-all cursor-pointer"
            >
              [ ABORT ]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
