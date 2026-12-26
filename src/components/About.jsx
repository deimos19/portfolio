import React from 'react';
import { ArrowDown } from 'lucide-react';
import DustCardReveal from './DustCardReveal';
import GlitchText from './GlitchText';
import { AUDIENCE_PILLARS, CAPABILITIES, EXPERIENCE } from '../data/portfolioData';

export default function About({ expanded = false, onExpand }) {
  return (
    <section
      id="about"
      className="relative w-full h-full bg-transparent overflow-y-auto lg:overflow-hidden flex flex-col"
    >
      <div
        className={`max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-16 transition-all duration-500 ${
          expanded
            ? 'pt-28 sm:pt-32 pb-28 lg:my-auto lg:py-20'
            : 'flex-1 flex flex-col justify-center pt-28 pb-36 lg:py-20'
        }`}
      >
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 ${
            expanded ? 'gap-8 sm:gap-10 lg:gap-16' : 'gap-0 lg:gap-16'
          } items-center`}
        >
          {/* Left Column: Centered at first, slides left smoothly on desktop; stays above card on mobile */}
          <div
            className={`lg:col-span-5 relative transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              expanded ? 'lg:translate-x-0' : 'lg:translate-x-[78%]'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none select-none font-display text-[15vw] sm:text-[96px] lg:text-[124px] leading-none text-watermark-gradient absolute -top-6 sm:-top-9 -left-2"
            >
              ABOUT
            </span>

            <div className="relative z-10">
              <div className="flex items-center mb-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#0b0b0d]/65 dark:text-white/70">
                  WHO I BUILD FOR
                </span>
                <span className="w-20 h-[1px] bg-black/25 dark:bg-white/35 ml-5" aria-hidden="true" />
              </div>

              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0b0b0d] dark:text-white mb-4 leading-[1.12]">
                <GlitchText text="Softwares built with" intervalMs={3600} initialDelayMs={700} />{' '}
                <span className="font-light text-black/60 dark:text-white/70">
                  clarity &amp; velocity.
                </span>
              </h2>

              <p className="text-sm sm:text-[15px] leading-relaxed text-black/65 dark:text-white/65 mb-7 max-w-md">
                I&apos;m Deva, an independent full-stack software developer partnering directly with
                founders and creative teams—owning the path from technical architecture to final
                pixel polish.
              </p>

              {/* Key Stats Strip */}
              <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-5 border-t border-black/10 dark:border-white/10">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-[#0b0b0d] dark:text-white">
                    <GlitchText text="4+" intervalMs={4300} initialDelayMs={1100} />
                  </div>
                  <div className="text-xs text-black/55 dark:text-white/55 mt-0.5">
                    Years Shipping
                  </div>
                </div>
                <span className="h-8 w-[1px] bg-black/15 dark:bg-white/20" aria-hidden="true" />
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-[#0b0b0d] dark:text-white">
                    <GlitchText text="25+" intervalMs={4900} initialDelayMs={1800} />
                  </div>
                  <div className="text-xs text-black/55 dark:text-white/55 mt-0.5">
                    Projects Shipped
                  </div>
                </div>
                <span className="h-8 w-[1px] bg-black/15 dark:bg-white/20" aria-hidden="true" />
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-[#0b0b0d] dark:text-white">
                    <GlitchText text="100%" intervalMs={5300} initialDelayMs={2500} />
                  </div>
                  <div className="text-xs text-black/55 dark:text-white/55 mt-0.5">
                    Custom Code
                  </div>
                </div>
              </div>

              {!expanded && (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={onExpand}
                    className="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-[#0b0b0d] hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0b0b0d] text-xs font-medium transition-colors cursor-pointer"
                  >
                    <span>Stack &amp; Timeline</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Forms out of dust on scroll */}
          <div className="lg:col-span-7">
            <DustCardReveal expanded={expanded}>
              <div className="smoked-glass rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="w-9 h-[2px] bg-[#0b0b0d] dark:bg-white" />

                {/* Audience Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {AUDIENCE_PILLARS.map((pillar, idx) => (
                    <div
                      key={pillar.number}
                      className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 p-4"
                    >
                      <div className="text-[11px] font-mono text-black/45 dark:text-white/45 mb-1">
                        {pillar.number} · {pillar.title}
                      </div>
                      <h3 className="text-xs sm:text-sm font-semibold text-[#0b0b0d] dark:text-white mb-1 leading-snug">
                        <GlitchText
                          text={pillar.headline}
                          intervalMs={4600 + idx * 700}
                          initialDelayMs={1300 + idx * 800}
                        />
                      </h3>
                      <p className="text-[11px] leading-relaxed text-black/60 dark:text-white/60">
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Capabilities Pills */}
                <div className="flex flex-wrap gap-2">
                  {CAPABILITIES.flatMap((cap) => cap.tags)
                    .slice(0, 8)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-[11px] text-black/75 dark:text-white/75 bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                </div>

                {/* Experience Timeline */}
                <div className="space-y-3 pt-4 border-t border-black/10 dark:border-white/10">
                  {EXPERIENCE.map((exp, idx) => (
                    <div
                      key={exp.period}
                      className={`flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-4 ${
                        idx !== EXPERIENCE.length - 1
                          ? 'pb-3 border-b border-black/10 dark:border-white/10'
                          : ''
                      }`}
                    >
                      <div className="sm:w-32 shrink-0 text-[11px] font-mono text-black/50 dark:text-white/50 pt-0.5">
                        {exp.period}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs sm:text-sm font-semibold text-[#0b0b0d] dark:text-white">
                          <GlitchText
                            text={exp.role}
                            intervalMs={5000 + idx * 650}
                            initialDelayMs={1600 + idx * 750}
                          />{' '}
                          <span className="font-normal text-black/50 dark:text-white/50">
                            — {exp.company}
                          </span>
                        </div>
                        <p className="text-[11px] text-black/60 dark:text-white/60 mt-0.5 leading-relaxed">
                          {exp.note}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DustCardReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
