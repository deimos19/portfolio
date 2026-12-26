import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Check, Copy } from 'lucide-react';
import DustCardReveal from './DustCardReveal';
import GlitchText from './GlitchText';
import { SOCIAL_LINKS } from '../data/portfolioData';

const SCOPES = ['Brand Site', 'MVP / SaaS', 'Creator Tool', 'Consulting'];

export default function Contact({ expanded = false, onExpand }) {
  const [selectedScope, setSelectedScope] = useState('MVP / SaaS');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(SOCIAL_LINKS.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', message: '' });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <section
      id="contact"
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
          {/* Left Column: Centered at first, slides left smoothly on desktop; stays above form on mobile */}
          <div
            className={`lg:col-span-5 relative transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              expanded ? 'lg:translate-x-0' : 'lg:translate-x-[78%]'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none select-none font-display text-[15vw] sm:text-[96px] lg:text-[124px] leading-none text-watermark-gradient absolute -top-6 sm:-top-9 -left-2"
            >
              CONTACT
            </span>

            <div className="relative z-10">
              <div className="flex items-center mb-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#0b0b0d]/65 dark:text-white/70">
                  GET IN TOUCH
                </span>
                <span className="w-20 h-[1px] bg-black/25 dark:bg-white/35 ml-5" aria-hidden="true" />
              </div>

              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0b0b0d] dark:text-white mb-4">
                <GlitchText text="Let's build" intervalMs={3500} initialDelayMs={800} />{' '}
                <span className="font-light text-black/60 dark:text-white/70">something lasting.</span>
              </h2>

              <p className="text-sm sm:text-[15px] leading-relaxed text-black/65 dark:text-white/65 mb-7 max-w-md">
                Have a product in mind or looking for a dedicated freelance developer to ship your
                next release? Drop a note and I&apos;ll reply within 24 hours.
              </p>

              {/* Availability Badge */}
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/80 dark:bg-white/[0.04] border border-black/10 dark:border-white/12 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0b0b0d] dark:bg-white opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0b0b0d] dark:bg-white" />
                </span>
                <span className="text-xs text-[#0b0b0d]/80 dark:text-white/80 tracking-wide">
                  Available for select freelance projects
                </span>
              </div>

              {/* Copy Email Bar */}
              <div className="flex items-center gap-3 mb-7">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/80 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-black/12 dark:border-white/15 text-sm text-[#0b0b0d] dark:text-white transition-colors cursor-pointer"
                >
                  <span>{SOCIAL_LINKS.email}</span>
                  {copied ? (
                    <Check className="w-4 h-4 text-[#0b0b0d] dark:text-white" />
                  ) : (
                    <Copy className="w-4 h-4 text-black/55 dark:text-white/60" />
                  )}
                </button>
                {copied && <span className="text-xs text-black/60 dark:text-white/60">Copied</span>}
              </div>

              {/* Social Links + Open Form CTA */}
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
                    <span>Send a Note</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Forms out of dust on scroll */}
          <div className="lg:col-span-7">
            <DustCardReveal expanded={expanded}>
              <form onSubmit={handleSubmit} className="smoked-glass rounded-2xl p-6 sm:p-8">
                <div className="w-9 h-[2px] bg-[#0b0b0d] dark:bg-white mb-5" />

                {/* Scope Selector */}
                <div className="mb-5">
                  <label className="block text-[11px] uppercase tracking-[0.25em] text-black/55 dark:text-white/55 mb-2.5">
                    Project Scope
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SCOPES.map((scope) => {
                      const active = selectedScope === scope;
                      return (
                        <button
                          key={scope}
                          type="button"
                          onClick={() => setSelectedScope(scope)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0b0b0d] text-white dark:bg-white dark:text-[#0b0b0d]'
                              : 'border border-black/15 dark:border-white/15 text-black/65 dark:text-white/65 hover:border-black/35 dark:hover:border-white/35 hover:text-[#0b0b0d] dark:hover:text-white'
                          }`}
                        >
                          {scope}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[11px] uppercase tracking-[0.25em] text-black/55 dark:text-white/55 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Rivera"
                      className="w-full rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/15 dark:border-white/15 px-4 py-2.5 text-sm text-[#0b0b0d] dark:text-white placeholder:text-black/35 dark:placeholder:text-white/30 focus:outline-none focus:border-black/50 dark:focus:border-white/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[11px] uppercase tracking-[0.25em] text-black/55 dark:text-white/55 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="alex@company.com"
                      className="w-full rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/15 dark:border-white/15 px-4 py-2.5 text-sm text-[#0b0b0d] dark:text-white placeholder:text-black/35 dark:placeholder:text-white/30 focus:outline-none focus:border-black/50 dark:focus:border-white/50 transition-colors"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label
                    htmlFor="contact-message"
                    className="block text-[11px] uppercase tracking-[0.25em] text-black/55 dark:text-white/55 mb-1.5"
                  >
                    Project Brief
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell me about your timeline, goals, and what we're building..."
                    className="w-full rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/15 dark:border-white/15 px-4 py-2.5 text-sm text-[#0b0b0d] dark:text-white placeholder:text-black/35 dark:placeholder:text-white/30 focus:outline-none focus:border-black/50 dark:focus:border-white/50 transition-colors resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="group inline-flex items-center gap-4 bg-[#0b0b0d] hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-[#0b0b0d] rounded-full pl-6 pr-1.5 py-1.5 text-[13.5px] font-semibold transition-all duration-300 cursor-pointer"
                  >
                    <span>{submitted ? 'Message Sent' : 'Send Message'}</span>
                    <span className="w-8 h-8 rounded-full bg-white text-[#0b0b0d] dark:bg-[#0b0b0d] dark:text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                      {submitted ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {submitted && (
                    <span className="text-xs text-black/75 dark:text-white/75">
                      Thanks! Your brief for{' '}
                      <GlitchText
                        as="strong"
                        text={selectedScope}
                        intervalMs={3600}
                        initialDelayMs={300}
                        className="text-[#0b0b0d] dark:text-white font-semibold"
                      />{' '}
                      is queued.
                    </span>
                  )}
                </div>
              </form>
            </DustCardReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
