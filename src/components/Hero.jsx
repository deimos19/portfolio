import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import DustText from './DustText';
import DustCardReveal from './DustCardReveal';
import GlitchText from './GlitchText';
import { SOCIAL_LINKS } from '../data/portfolioData';

const HERO_ROLE_PHRASES = ["I'M DEVA", 'AND I DO DEV'];

const FOCUS_PILLARS = [
  { code: '01', title: 'Brands', detail: 'Editorial Flagships' },
  { code: '02', title: 'Founders', detail: 'Zero-to-One MVPs' },
  { code: '03', title: 'Creators', detail: 'Custom Platforms' },
];

export default function Hero({ expanded = false, onExpand, onNavigate }) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadCV = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2400);
  };

  return (
    <section
      id="home"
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
              DEVA
            </span>

            <div className="relative z-10">
              <div className="flex items-center mb-3">
                <DustText
                  phrases={HERO_ROLE_PHRASES}
                  holdMs={3000}
                  className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#0b0b0d]/65 dark:text-white/70"
                />
                <span className="w-20 h-[1px] bg-black/25 dark:bg-white/35 ml-5" aria-hidden="true" />
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0b0b0d] dark:text-white mb-4">
                <GlitchText text="Freelance" intervalMs={3400} initialDelayMs={800} />{' '}
                <span className="font-light text-black/60 dark:text-white/70">
                  Software Developer.
                </span>
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-black/65 dark:text-white/65 mb-7 max-w-md">
                Crafting fast, minimal web applications, POS workspaces, and bespoke storefronts
                at{' '}
                <GlitchText
                  text="imdeva.dev"
                  intervalMs={4200}
                  initialDelayMs={1700}
                  className="text-[#0b0b0d] dark:text-white font-medium"
                />.
              </p>

              {/* Availability Badge */}
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/80 dark:bg-white/[0.04] border border-black/10 dark:border-white/12 mb-7">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0b0b0d] dark:bg-white opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0b0b0d] dark:bg-white" />
                </span>
                <span className="text-xs text-[#0b0b0d]/80 dark:text-white/80 tracking-wide">
                  Available for select freelance projects
                </span>
              </div>

              {/* Social Links + Explore CTA */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={SOCIAL_LINKS.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 h-9 rounded-full border border-black/20 dark:border-white/30 hover:border-black dark:hover:border-white hover:bg-black/5 dark:hover:bg-white/10 inline-flex items-center justify-center text-xs text-black/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href={SOCIAL_LINKS.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 h-9 rounded-full border border-black/20 dark:border-white/30 hover:border-black dark:hover:border-white hover:bg-black/5 dark:hover:bg-white/10 inline-flex items-center justify-center text-xs text-black/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={SOCIAL_LINKS.github}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 h-9 rounded-full border border-black/20 dark:border-white/30 hover:border-black dark:hover:border-white hover:bg-black/5 dark:hover:bg-white/10 inline-flex items-center justify-center text-xs text-black/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
                >
                  GitHub
                </a>

                {!expanded && (
                  <button
                    type="button"
                    onClick={onExpand}
                    className="ml-1 inline-flex items-center gap-2 px-4 h-9 rounded-full bg-[#0b0b0d] hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0b0b0d] text-xs font-medium transition-colors cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Forms out of dust on scroll */}
          <div className="lg:col-span-7">
            <DustCardReveal expanded={expanded}>
              <div className="smoked-glass rounded-2xl p-6 sm:p-8">
                <div className="w-9 h-[2px] bg-[#0b0b0d] dark:bg-white mb-6" />

                <p className="text-xl sm:text-2xl leading-[1.4] font-light text-[#0b0b0d]/85 dark:text-white/85 tracking-[-0.01em] mb-7 max-w-lg">
                  I build{' '}
                  <GlitchText
                    as="strong"
                    text="softwares"
                    intervalMs={3900}
                    initialDelayMs={1200}
                    className="font-semibold text-[#0b0b0d] dark:text-white"
                  />{' '}
                  for brands, founders and creators — turning product ideas into{' '}
                  <GlitchText
                    as="strong"
                    text="clean, scalable web systems"
                    intervalMs={4700}
                    initialDelayMs={2300}
                    className="font-semibold text-[#0b0b0d] dark:text-white"
                  />.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
                  {FOCUS_PILLARS.map((item, idx) => (
                    <div
                      key={item.code}
                      className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 p-4"
                    >
                      <div className="text-[11px] font-mono text-black/45 dark:text-white/45 mb-1">
                        {item.code}
                      </div>
                      <div className="text-sm font-semibold text-[#0b0b0d] dark:text-white">
                        <GlitchText
                          text={item.title}
                          intervalMs={4500 + idx * 700}
                          initialDelayMs={1500 + idx * 900}
                        />
                      </div>
                      <div className="text-xs text-black/55 dark:text-white/55 mt-0.5">
                        {item.detail}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-black/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => onNavigate?.('projects')}
                    className="group inline-flex items-center gap-4 bg-[#0b0b0d] hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0b0b0d] rounded-full pl-6 pr-1.5 py-1.5 text-[13.5px] font-semibold transition-all duration-300 cursor-pointer"
                  >
                    <span>Show My Works</span>
                    <span className="w-8 h-8 rounded-full bg-white text-[#0b0b0d] dark:bg-[#0b0b0d] dark:text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>

                  <a
                    href="/Deva-CV.pdf"
                    download="Deva-CV.pdf"
                    onClick={handleDownloadCV}
                    className="group inline-flex items-center gap-3 rounded-full border border-black/20 dark:border-white/25 hover:border-black dark:hover:border-white px-5 py-2.5 text-[13px] font-medium text-[#0b0b0d] dark:text-white transition-colors"
                  >
                    <span>{downloaded ? 'CV Downloaded' : 'Download CV'}</span>
                    {downloaded ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5" />
                    )}
                  </a>
                </div>
              </div>
            </DustCardReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
