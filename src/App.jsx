import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import About from './components/About';
import Contact from './components/Contact';
import DustBackground from './components/DustBackground';
import DustStage from './components/DustStage';
import SplashScreen from './components/SplashScreen';
import OrbitalAlertModal from './components/OrbitalAlertModal';
import LightModeWarning from './components/LightModeWarning';
import GlitchImage from './components/GlitchImage';
import dpImage from './assets/dp/dp.jpeg';
import { transmissionAudio } from './utils/transmissionAudio';

const NAV_SECTIONS = ['home', 'about', 'contact'];
const ALL_SECTIONS = ['home', 'projects', 'about', 'contact'];

function PortfolioShell() {
  const { setTheme } = useTheme();
  const [splashState, setSplashState] = useState('active'); // 'active' | 'revealing' | 'done'
  const [orbitalAlertOpen, setOrbitalAlertOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [expandedSections, setExpandedSections] = useState({
    home: false,
    about: false,
    contact: false,
  });
  const [direction, setDirection] = useState(1);
  const [transitionPhase, setTransitionPhase] = useState('idle');
  const [soundOn, setSoundOn] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(false);

  const wheelLockRef = useRef(0);
  const introReady = splashState !== 'active';

  const handleEnterChoice = useCallback((withSound) => {
    setSoundOn(withSound);
  }, []);

  const handleRevealStart = useCallback(() => {
    setSplashState('revealing');
    transmissionAudio.transitionToWebAudio(activeSection);
  }, [activeSection]);

  const handleSplashComplete = useCallback(() => {
    setSplashState('done');
    transmissionAudio.transitionToWebAudio(activeSection);
  }, [activeSection]);

  const handleRequestLightMode = useCallback(() => {
    setOrbitalAlertOpen(true);
    if (soundOn) transmissionAudio.playSignalBeep(980, 0.06);
  }, [soundOn]);

  const handleConfirmIllumination = useCallback(() => {
    setOrbitalAlertOpen(false);
    setTheme('light');
    if (soundOn) transmissionAudio.playSignalBeep(1180, 0.05);
  }, [setTheme, soundOn]);

  const handleAbortIllumination = useCallback(() => {
    setOrbitalAlertOpen(false);
    if (soundOn) transmissionAudio.playSignalBeep(420, 0.05);
  }, [soundOn]);

  const toggleSound = async () => {
    const next = await transmissionAudio.toggleSound(activeSection);
    setSoundOn(next);
    if (next) {
      transmissionAudio.playTunePing(activeSection);
    }
  };

  const setSectionExpanded = useCallback((sectionId, value) => {
    setExpandedSections((prev) =>
      prev[sectionId] === value ? prev : { ...prev, [sectionId]: value }
    );
  }, []);

  const navigateTo = useCallback(
    (targetId) => {
      if (!ALL_SECTIONS.includes(targetId) || targetId === activeSection) return;
      const fromIdx = ALL_SECTIONS.indexOf(activeSection);
      const toIdx = ALL_SECTIONS.indexOf(targetId);
      setDirection(toIdx >= fromIdx ? 1 : -1);
      if (targetId in expandedSections) setSectionExpanded(targetId, false);
      setActiveSection(targetId);
      if (soundOn) transmissionAudio.playTunePing(targetId);
    },
    [activeSection, expandedSections, setSectionExpanded, soundOn]
  );

  const handlePrev = useCallback(() => {
    if (activeSection === 'projects') {
      setDirection(-1);
      setSectionExpanded('home', true);
      setActiveSection('home');
      if (soundOn) transmissionAudio.playTunePing('home');
      return;
    }
    const idx = NAV_SECTIONS.indexOf(activeSection);
    const prevIdx = (idx - 1 + NAV_SECTIONS.length) % NAV_SECTIONS.length;
    const nextId = NAV_SECTIONS[prevIdx];
    setDirection(-1);
    setSectionExpanded(nextId, false);
    setActiveSection(nextId);
    if (soundOn) transmissionAudio.playTunePing(nextId);
  }, [activeSection, setSectionExpanded, soundOn]);

  const handleNext = useCallback(() => {
    if (activeSection === 'projects') {
      setDirection(1);
      setSectionExpanded('about', false);
      setActiveSection('about');
      if (soundOn) transmissionAudio.playTunePing('about');
      return;
    }
    const idx = NAV_SECTIONS.indexOf(activeSection);
    const nextIdx = (idx + 1) % NAV_SECTIONS.length;
    const nextId = NAV_SECTIONS[nextIdx];
    setDirection(1);
    setSectionExpanded(nextId, false);
    setActiveSection(nextId);
    if (soundOn) transmissionAudio.playTunePing(nextId);
  }, [activeSection, setSectionExpanded, soundOn]);

  // Track active section scroll position for navbar blur + per-section progress bar
  useEffect(() => {
    if (!introReady) return undefined;

    const measureSectionScroll = () => {
      const el = document.getElementById(activeSection);
      if (!el) {
        setIsScrolled(false);
        setScrollRatio(0);
        setHasOverflow(false);
        return;
      }
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      const overflows = maxScroll > 8;
      setHasOverflow(overflows);
      setIsScrolled(el.scrollTop > 2);
      setScrollRatio(overflows ? Math.min(1, Math.max(0, el.scrollTop / maxScroll)) : 0);
    };

    measureSectionScroll();
    const rafCheck = requestAnimationFrame(measureSectionScroll);

    const observedEl = document.getElementById(activeSection);
    let resizeObs;
    if (observedEl && typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(measureSectionScroll);
      resizeObs.observe(observedEl);
      if (observedEl.firstElementChild) {
        resizeObs.observe(observedEl.firstElementChild);
      }
    }

    const onScrollCapture = (e) => {
      if (e.target && e.target.id === activeSection) {
        measureSectionScroll();
      }
    };

    window.addEventListener('scroll', onScrollCapture, true);
    window.addEventListener('resize', measureSectionScroll);
    return () => {
      cancelAnimationFrame(rafCheck);
      resizeObs?.disconnect();
      window.removeEventListener('scroll', onScrollCapture, true);
      window.removeEventListener('resize', measureSectionScroll);
    };
  }, [introReady, activeSection, expandedSections, transitionPhase]);

  const { showProgress, sectionProgress } = (() => {
    const isExpandable = activeSection in expandedSections;
    if (isExpandable && !expandedSections[activeSection]) {
      return { showProgress: false, sectionProgress: 0 };
    }
    if (!hasOverflow || !isScrolled) {
      return { showProgress: false, sectionProgress: 0 };
    }
    return {
      showProgress: true,
      sectionProgress: Math.max(0.03, scrollRatio),
    };
  })();

  useEffect(() => {
    if (!introReady) return undefined;

    const onKeyDown = (e) => {
      if (e.defaultPrevented) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    const handleVerticalTravel = (dir) => {
      const now = Date.now();
      if (now - wheelLockRef.current < 1050) return;

      const sectionEl = document.getElementById(activeSection);
      const isScrollable = sectionEl && sectionEl.scrollHeight > sectionEl.clientHeight + 8;

      if (dir > 0) {
        if (activeSection in expandedSections && !expandedSections[activeSection]) {
          wheelLockRef.current = now;
          setSectionExpanded(activeSection, true);
          if (soundOn) transmissionAudio.playTunePing(activeSection);
          return;
        }
        if (
          isScrollable &&
          sectionEl.scrollTop + sectionEl.clientHeight < sectionEl.scrollHeight - 8
        ) {
          return;
        }
        wheelLockRef.current = now;
        handleNext();
      } else {
        if (isScrollable && sectionEl.scrollTop > 8) {
          return;
        }
        if (activeSection in expandedSections && expandedSections[activeSection]) {
          wheelLockRef.current = now;
          setSectionExpanded(activeSection, false);
          if (soundOn) transmissionAudio.playTunePing(activeSection);
          return;
        }
        wheelLockRef.current = now;
        handlePrev();
      }
    };

    const onWheel = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.target?.closest?.('[role="dialog"]')) return;
      if (Math.abs(e.deltaY) < 24) return;
      handleVerticalTravel(e.deltaY > 0 ? 1 : -1);
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchIgnored = false;

    const onTouchStart = (e) => {
      const target = e.target;
      if (
        target?.closest?.('[role="dialog"]') ||
        target?.closest?.('.card-swap-container') ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'INPUT'
      ) {
        touchIgnored = true;
        return;
      }
      touchIgnored = false;
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    };

    const onTouchEnd = (e) => {
      if (touchIgnored) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = touchStartX - t.clientX;
      const dy = touchStartY - t.clientY;
      if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx) * 1.25) {
        handleVerticalTravel(dy > 0 ? 1 : -1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [
    introReady,
    activeSection,
    expandedSections,
    setSectionExpanded,
    soundOn,
    handleNext,
    handlePrev,
  ]);

  useEffect(() => {
    const onGlobalClick = () => {
      transmissionAudio.playClickSound();
    };
    window.addEventListener('click', onGlobalClick, true);
    return () => {
      window.removeEventListener('click', onGlobalClick, true);
    };
  }, []);

  return (
    <div className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-[#f3f3f5] text-[#0b0b0d] dark:bg-[#050507] dark:text-white transition-colors duration-300">
      {/* Cosmic Dust Transmission Splash Screen */}
      {splashState !== 'done' && (
        <SplashScreen
          onEnterChoice={handleEnterChoice}
          onRevealStart={handleRevealStart}
          onComplete={handleSplashComplete}
        />
      )}

      {/* Persistent Top Telemetry & Nav */}
      <div
        className={`transition-opacity duration-700 ${
          introReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <Navbar
          activeSection={activeSection}
          introReady={introReady}
          isScrolled={isScrolled}
          showProgress={showProgress}
          sectionProgress={sectionProgress}
          onSelectSection={navigateTo}
          onRequestLightMode={handleRequestLightMode}
        />
      </div>

      <OrbitalAlertModal
        open={orbitalAlertOpen}
        onConfirm={handleConfirmIllumination}
        onAbort={handleAbortIllumination}
      />

      {/* Galactic Micro-Particles synced with section transitions */}
      <DustBackground transitionPhase={transitionPhase} direction={direction} />

      {/* Single-Window Cosmic Dust Particle Morphing Section Stage */}
      <main
        className={`relative w-full h-full z-20 transition-opacity duration-700 ${
          introReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <DustStage
          activeKey={activeSection}
          direction={direction}
          onPhaseChange={setTransitionPhase}
        >
          {(key) => {
            if (key === 'projects') {
              return <Projects />;
            }
            if (key === 'about') {
              return (
                <About
                  expanded={expandedSections.about}
                  onExpand={() => setSectionExpanded('about', true)}
                />
              );
            }
            if (key === 'contact') {
              return (
                <Contact
                  expanded={expandedSections.contact}
                  onExpand={() => setSectionExpanded('contact', true)}
                />
              );
            }
            return (
              <Hero
                expanded={expandedSections.home}
                onExpand={() => setSectionExpanded('home', true)}
                onNavigate={navigateTo}
              />
            );
          }}
        </DustStage>
      </main>

      {/* Bottom Telemetry Bar matching uixmat.dev template */}
      <footer
        className={`fixed bottom-0 inset-x-0 z-50 px-6 sm:px-9 lg:px-12 pb-5 sm:pb-7 pointer-events-none transition-opacity duration-700 ${
          introReady ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Bottom-Left Sound Toggle + Light Mode Warning */}
          <div className="flex items-center gap-3 pointer-events-auto">
            <LightModeWarning soundOn={soundOn} />

            <button
              type="button"
              onClick={toggleSound}
              className="hidden sm:inline-flex items-center gap-2.5 font-mono-ui text-[11px] text-black/45 dark:text-white/45 hover:text-[#0b0b0d] dark:hover:text-white transition-colors cursor-pointer"
            >
              {soundOn ? (
                <svg viewBox="0 0 28 10" className="w-7 h-2.5 stroke-current" fill="none">
                  <path
                    d="M1 5 Q4 1, 7 5 T13 5 T19 5 T25 5"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <span className="w-6 h-[1px] bg-current opacity-70" aria-hidden="true" />
              )}
              <span>{soundOn ? 'sound on' : 'sound off'}</span>
            </button>
          </div>

          {/* Bottom-Center Tuning Hint */}
          <div className="hidden md:flex items-center gap-2 font-mono-ui text-[11px] text-black/45 dark:text-white/45 pointer-events-auto">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous section"
              className="w-6 h-6 rounded border border-black/15 dark:border-white/15 bg-white/40 dark:bg-white/[0.03] hover:border-black/40 dark:hover:border-white/40 flex items-center justify-center text-black/70 dark:text-white/75 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next section"
              className="w-6 h-6 rounded border border-black/15 dark:border-white/15 bg-white/40 dark:bg-white/[0.03] hover:border-black/40 dark:hover:border-white/40 flex items-center justify-center text-black/70 dark:text-white/75 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3 h-3" />
            </button>
            <span className="ml-1">
              to tune between frequencies · scroll to travel
            </span>
          </div>

          {/* Bottom-Right DP Portrait (About section only) + [ ← ] tune [ → ] control */}
          <div className="relative ml-auto sm:ml-0 flex items-center gap-2.5 pointer-events-auto">
            {activeSection === 'about' && (
              <div
                className={`absolute bottom-full right-0 mb-3.5 transition-all duration-500 ${
                  transitionPhase === 'out' || transitionPhase === 'hold'
                    ? 'opacity-0 translate-y-2 scale-95 pointer-events-none'
                    : 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                }`}
              >
                <div className="smoked-glass rounded-xl p-1 shadow-[0_14px_36px_rgba(0,0,0,0.45)]">
                  <GlitchImage
                    src={dpImage}
                    alt="Deva portrait"
                    intervalMs={2300}
                    initialDelayMs={380}
                    className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-lg"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous section"
              title="Previous section"
              className="w-8 h-8 rounded-lg border border-black/15 dark:border-white/15 bg-white/60 dark:bg-white/[0.04] hover:border-black/50 dark:hover:border-white/45 hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[#0b0b0d] dark:text-white transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono-ui text-[11px] text-black/45 dark:text-white/45 px-0.5 select-none">
              tune
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next section"
              title="Next section"
              className="w-8 h-8 rounded-lg border border-black/15 dark:border-white/15 bg-white/60 dark:bg-white/[0.04] hover:border-black/50 dark:hover:border-white/45 hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[#0b0b0d] dark:text-white transition-all duration-200 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioShell />
    </ThemeProvider>
  );
}
