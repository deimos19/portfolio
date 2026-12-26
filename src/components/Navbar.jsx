import React, { useState } from 'react';
import { Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { NAV_LINKS, SOCIAL_LINKS } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import ScrambleText from './ScrambleText';
import GlitchText from './GlitchText';

const FREQUENCY_READOUT = {
  home: 'rx 1420.406 mhz · home',
  projects: 'rx 1612.231 mhz · works',
  about: 'rx 1665.402 mhz · about',
  contact: 'rx 1720.530 mhz · contact',
};

function ThemeToggleButton({ onRequestLightMode }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const handleClick = () => {
    if (isDark && onRequestLightMode) {
      onRequestLightMode();
    } else {
      toggleTheme();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="h-7 px-2.5 rounded-md border border-black/15 dark:border-white/20 bg-white/45 dark:bg-white/[0.07] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] hover:border-black/40 dark:hover:border-white/40 flex items-center gap-1.5 font-mono-ui text-[11px] text-[#0b0b0d]/85 dark:text-white/85 hover:text-[#0b0b0d] dark:hover:text-white transition-all duration-200 cursor-pointer"
    >
      {isDark ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
      <span className="hidden sm:inline">{isDark ? 'light' : 'dark'}</span>
    </button>
  );
}

export default function Navbar({
  activeSection = 'home',
  introReady = true,
  isScrolled = false,
  showProgress = false,
  sectionProgress = 0,
  onSelectSection,
  onReplaySplash,
  onRequestLightMode,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMobileOpen(false);
    onSelectSection?.(id);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 py-5 sm:py-6 pointer-events-none transition-all duration-300 ${
        isScrolled ? 'nav-glass-scrolled' : 'bg-transparent'
      }`}
    >
      <div className="w-full mx-auto px-6 sm:px-9 lg:px-12 pointer-events-auto">
        <div className="flex items-start justify-between">
          {/* Top-Left Telemetry Block matching template */}
          <div className="flex flex-col">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, 'home')}
              className="font-mono-ui text-[12px] sm:text-[13px] font-medium tracking-tight text-[#0b0b0d] dark:text-white hover:opacity-80 transition-opacity"
            >
              <GlitchText text="imdeva.dev" intervalMs={5400} initialDelayMs={2000} />
            </a>
            <span className="font-mono-ui text-[11px] text-black/45 dark:text-white/45 mt-0.5">
              Freelance Developer
            </span>

            {/* Minimal Social Row */}
            <div className="flex items-center gap-3 mt-2.5 text-black/55 dark:text-white/55">
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="font-mono-ui text-[11px] font-bold hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
              >
                in
              </a>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.94c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                </svg>
              </a>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 20.5 11.8Z" />
                </svg>
              </a>
              <a
                href={`mailto:${SOCIAL_LINKS.email}`}
                aria-label="Email"
                className="hover:text-[#0b0b0d] dark:hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                  <path d="m4.5 7 7.5 5.5L19.5 7" />
                </svg>
              </a>
            </div>

            <span className="hidden sm:block font-mono-ui text-[10.5px] text-black/35 dark:text-white/35 mt-2.5 tracking-wide">
              {introReady ? (
                <ScrambleText
                  text={FREQUENCY_READOUT[activeSection] || FREQUENCY_READOUT.home}
                  duration={580}
                />
              ) : (
                FREQUENCY_READOUT.home
              )}
            </span>
          </div>

          {/* Top-Right Diamond Navigation + Theme Toggle */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            <nav className="flex items-center gap-6 lg:gap-7" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.id)}
                    className={`inline-flex items-center gap-1.5 font-mono-ui text-[12px] tracking-wide transition-colors duration-200 ${
                      isActive
                        ? 'text-[#0b0b0d] dark:text-white font-semibold'
                        : 'text-black/45 dark:text-white/45 hover:text-[#0b0b0d] dark:hover:text-white'
                    }`}
                  >
                    <span>{link.id === 'projects' ? 'Works' : link.label}</span>
                    <span className="text-[10px] leading-none" aria-hidden="true">
                      {isActive ? '✦' : '◇'}
                    </span>
                  </a>
                );
              })}
            </nav>

            {onReplaySplash && (
              <button
                type="button"
                onClick={onReplaySplash}
                title="Replay cosmic transmission splash"
                aria-label="Replay splash screen"
                className="h-7 px-2.5 rounded-md border border-black/15 dark:border-white/20 bg-white/45 dark:bg-white/[0.07] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] hover:border-black/40 dark:hover:border-white/40 flex items-center gap-1.5 font-mono-ui text-[11px] text-[#0b0b0d]/85 dark:text-white/85 hover:text-[#0b0b0d] dark:hover:text-white transition-all duration-200 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden sm:inline">intro</span>
              </button>
            )}

            <ThemeToggleButton onRequestLightMode={onRequestLightMode} />
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            {onReplaySplash && (
              <button
                type="button"
                onClick={onReplaySplash}
                title="Replay cosmic transmission splash"
                aria-label="Replay splash screen"
                className="h-7 px-2.5 rounded-md border border-black/15 dark:border-white/20 bg-white/45 dark:bg-white/[0.07] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] hover:border-black/40 dark:hover:border-white/40 flex items-center gap-1.5 font-mono-ui text-[11px] text-[#0b0b0d]/85 dark:text-white/85 hover:text-[#0b0b0d] dark:hover:text-white transition-all duration-200 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden sm:inline">intro</span>
              </button>
            )}

            <ThemeToggleButton onRequestLightMode={onRequestLightMode} />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="w-7 h-7 rounded-md border border-black/15 dark:border-white/20 bg-white/45 dark:bg-white/[0.07] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] hover:border-black/40 dark:hover:border-white/40 flex items-center justify-center text-[#0b0b0d]/90 dark:text-white/90 transition-all duration-200 cursor-pointer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="md:hidden mt-3 rounded-2xl nav-glass-menu p-3 flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.id)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl font-mono-ui text-xs transition-colors ${
                    isActive
                      ? 'bg-black/[0.06] dark:bg-white/[0.1] border border-black/10 dark:border-white/15 text-[#0b0b0d] dark:text-white font-semibold'
                      : 'text-black/65 dark:text-white/65 hover:bg-black/[0.03] dark:hover:bg-white/[0.05] hover:text-[#0b0b0d] dark:hover:text-white'
                  }`}
                >
                  <span>{link.id === 'projects' ? 'Works' : link.label}</span>
                  <span>{isActive ? '✦' : '◇'}</span>
                </a>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-width bottom progress line shown once section is expanded and scrolled */}
      <div
        aria-hidden="true"
        className={`absolute bottom-0 inset-x-0 h-[1.5px] bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden transition-opacity duration-300 ${
          showProgress ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="h-full bg-[#0b0b0d]/85 dark:bg-[#e0eaff]/95 dark:shadow-[0_0_8px_rgba(224,234,255,0.6)] transition-[width] duration-300 ease-out"
          style={{
            width: `${showProgress ? Math.round(Math.max(0, Math.min(1, sectionProgress)) * 100) : 0}%`,
          }}
        />
      </div>
    </header>
  );
}
