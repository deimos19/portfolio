import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, X, ExternalLink } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import CardSwap, { Card } from './CardSwap';
import GlitchText from './GlitchText';
import { useTheme } from '../context/ThemeContext';

const CATEGORIES = ['All', 'SaaS & Web Apps', 'E-Commerce', 'Brand & D2C'];

export default function Projects({ onCardProgress }) {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [frontIndex, setFrontIndex] = useState(0);
  const [activeProject, setActiveProject] = useState(null);
  const cardSwapRef = useRef(null);

  const filteredProjects =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === selectedCategory);

  const safeIndex = Math.min(frontIndex, Math.max(0, filteredProjects.length - 1));
  const spotlightProject = filteredProjects[safeIndex] ?? filteredProjects[0];

  React.useEffect(() => {
    onCardProgress?.({
      index: safeIndex,
      total: Math.max(1, filteredProjects.length),
    });
  }, [safeIndex, filteredProjects.length, onCardProgress]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setFrontIndex(0);
  };

  return (
    <section
      id="projects"
      className="relative w-full h-full bg-transparent overflow-y-auto lg:overflow-hidden flex flex-col justify-start lg:justify-center"
    >
      <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-16 pt-28 sm:pt-32 pb-28 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left Column: Watermark, Eyebrow, Active Website Analysis & Controls (matching Contact container) */}
          {spotlightProject && (
            <div className="lg:col-span-5 relative order-2 lg:order-1">
              <span
                aria-hidden="true"
                className="pointer-events-none select-none font-display text-[15vw] sm:text-[96px] lg:text-[124px] leading-none text-watermark-gradient absolute -top-6 sm:-top-9 -left-2"
              >
                WORKS
              </span>

              <div className="relative z-10">
                <div className="flex items-center mb-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#0b0b0d]/65 dark:text-white/70">
                    {spotlightProject.index} — {spotlightProject.category}
                  </span>
                  <span className="w-16 h-[1px] bg-black/25 dark:bg-white/35 ml-5" aria-hidden="true" />
                </div>

                <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0b0b0d] dark:text-white mb-2">
                  <GlitchText
                    key={spotlightProject.id}
                    text={spotlightProject.title}
                    intervalMs={3600}
                    initialDelayMs={700}
                  />
                </h2>

                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="text-xs text-black/55 dark:text-white/55">
                    {spotlightProject.role}
                  </span>
                  <span className="h-3 w-[1px] bg-black/20 dark:bg-white/20" />
                  <a
                    href={spotlightProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#0b0b0d]/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-black/55 dark:text-white/60" />
                    <span>{spotlightProject.domain}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-black/65 dark:text-white/65 mb-5 max-w-md">
                  {spotlightProject.description}
                </p>

                {/* Highlights Strip */}
                <div className="grid grid-cols-3 gap-2.5 mb-5">
                  {spotlightProject.highlights.map((item, idx) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-white/75 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 p-3"
                    >
                      <div className="text-xs sm:text-sm font-semibold text-[#0b0b0d] dark:text-white truncate">
                        <GlitchText
                          key={`${spotlightProject.id}-${item.label}`}
                          text={item.value}
                          intervalMs={4400 + idx * 650}
                          initialDelayMs={1200 + idx * 700}
                        />
                      </div>
                      <div className="text-[11px] text-black/55 dark:text-white/50 mt-0.5">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stack Pills */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {spotlightProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-full text-[11px] text-black/75 dark:text-white/75 bg-white/75 dark:bg-white/[0.04] border border-black/10 dark:border-white/10"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Actions & Deck Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-black/10 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <a
                      href={spotlightProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-3 bg-[#0b0b0d] hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0b0b0d] rounded-full pl-5 pr-1.5 py-1.5 text-xs sm:text-[13px] font-semibold transition-all duration-200"
                    >
                      <span>Visit Live Site</span>
                      <span className="w-7 h-7 rounded-full bg-white text-[#0b0b0d] dark:bg-[#0b0b0d] dark:text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setActiveProject(spotlightProject)}
                      className="px-4 py-2 rounded-full border border-black/20 dark:border-white/20 hover:border-black/50 dark:hover:border-white/50 text-xs font-medium text-[#0b0b0d]/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      Details
                    </button>
                  </div>

                  {filteredProjects.length > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => cardSwapRef.current?.prev()}
                        aria-label="Previous project card"
                        className="w-8 h-8 rounded-full border border-black/20 dark:border-white/25 hover:border-black dark:hover:border-white hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[#0b0b0d]/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono text-black/55 dark:text-white/55 px-1">
                        {String(safeIndex + 1).padStart(2, '0')} /{' '}
                        {String(filteredProjects.length).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => cardSwapRef.current?.next()}
                        aria-label="Next project card"
                        className="w-8 h-8 rounded-full border border-black/20 dark:border-white/25 hover:border-black dark:hover:border-white hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[#0b0b0d]/80 dark:text-white/80 hover:text-[#0b0b0d] dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Right Column: Smoked Glass Container housing Category Filter + CardSwap Stack */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="smoked-glass rounded-2xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="w-9 h-[2px] bg-[#0b0b0d] dark:bg-white" />
                <div className="flex flex-wrap items-center gap-1.5">
                  {CATEGORIES.map((category) => {
                    const isSelected = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => handleCategoryChange(category)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-[#0b0b0d] text-white dark:bg-white dark:text-[#0b0b0d]'
                            : 'border border-black/15 dark:border-white/15 text-black/65 dark:text-white/65 hover:text-[#0b0b0d] dark:hover:text-white hover:border-black/35 dark:hover:border-white/35'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-[310px] sm:h-[360px] lg:h-[390px] w-full">
                <CardSwap
                  key={`${selectedCategory}-${theme}`}
                  ref={cardSwapRef}
                  width={440}
                  height={300}
                  cardDistance={46}
                  verticalDistance={46}
                  depth={82}
                  skewAmount={5}
                  visibleCards={4}
                  delay={4200}
                  autoplay
                  pauseOnHover
                  draggable
                  theme={theme}
                  onChange={(idx) => setFrontIndex(idx)}
                  onCardClick={(idx) => {
                    if (idx === safeIndex) {
                      setActiveProject(filteredProjects[idx]);
                    }
                  }}
                >
                  {filteredProjects.map((project) => (
                    <Card key={project.id} className="p-2.5 flex flex-col">
                      <div className="flex items-center justify-between px-3 py-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-[2px] bg-[#0b0b0d]/85 dark:bg-white/90 shrink-0" />
                          <span className="text-[11px] font-mono text-black/60 dark:text-white/60 shrink-0">
                            {project.index}
                          </span>
                          <span className="h-3 w-[1px] bg-black/15 dark:bg-white/20 shrink-0" />
                          <span className="text-xs font-medium text-[#0b0b0d] dark:text-white truncate">
                            {project.title}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-black/50 dark:text-white/50 shrink-0 ml-2">
                          {project.domain}
                        </span>
                      </div>

                      <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#e5e5e8] dark:bg-[#0b0b0d]">
                        <img
                          src={project.image}
                          alt={`${project.title} (${project.domain}) website preview`}
                          draggable={false}
                          className="w-full h-full object-cover object-center scale-[1.05] origin-top-left select-none pointer-events-none"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
                        <div className="absolute inset-x-3.5 bottom-2.5 flex items-center justify-between gap-3 pointer-events-none">
                          <span className="text-[10px] uppercase tracking-[0.22em] text-white/90 font-medium">
                            {project.category}
                          </span>
                          <span className="w-6 h-6 rounded-full bg-white text-[#0b0b0d] flex items-center justify-center shadow-md">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </CardSwap>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Project Preview Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/60 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="smoked-glass rounded-2xl max-w-2xl w-full p-6 sm:p-9 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-9 h-9 rounded-full border border-black/15 dark:border-white/20 flex items-center justify-center text-black/70 dark:text-white/75 hover:text-[#0b0b0d] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-[2px] bg-[#0b0b0d] dark:bg-white" />
              <span className="text-xs uppercase tracking-[0.25em] text-black/60 dark:text-white/60">
                {activeProject.index} — {activeProject.client}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-[#0b0b0d] dark:text-white mb-4">
              <GlitchText text={activeProject.title} intervalMs={3500} initialDelayMs={500} />
            </h3>

            <div className="mb-6 rounded-xl overflow-hidden border border-black/10 dark:border-white/12 aspect-video bg-[#e5e5e8] dark:bg-[#0b0b0d]">
              <img
                src={activeProject.image}
                alt={`${activeProject.title} website mockup`}
                className="w-full h-full object-cover object-center scale-[1.05] origin-top-left"
              />
            </div>

            <p className="text-[15px] leading-relaxed text-black/75 dark:text-white/75 mb-6">
              {activeProject.description}
            </p>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {activeProject.highlights.map((item, idx) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 p-3.5"
                >
                  <div className="text-sm sm:text-base font-semibold text-[#0b0b0d] dark:text-white">
                    <GlitchText
                      text={item.value}
                      intervalMs={4200 + idx * 600}
                      initialDelayMs={900 + idx * 600}
                    />
                  </div>
                  <div className="text-[11px] text-black/55 dark:text-white/55 mt-0.5">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 mb-7">
              {activeProject.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full text-xs text-black/80 dark:text-white/80 bg-black/[0.04] dark:bg-white/[0.05] border border-black/10 dark:border-white/12"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-black/10 dark:border-white/10">
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 bg-[#0b0b0d] hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0b0b0d] rounded-full px-5 py-2.5 text-xs font-semibold transition-colors"
              >
                <span>Visit {activeProject.domain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
