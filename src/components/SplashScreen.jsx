import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Headphones } from 'lucide-react';
import ScrambleText from './ScrambleText';
import BootStatusLog from './BootStatusLog';
import TransmissionLog from './TransmissionLog';
import {
  sampleTextTargets,
  fluidCurl,
  clamp01,
  easeInOutCubic,
  easeOutQuart,
} from '../utils/dustEngine';
import { transmissionAudio } from '../utils/transmissionAudio';

const SIGNAL_GLITCH_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_./<>|';
const ACQUIRING_TEXT = 'acquiring signal...';
const ACQUIRED_TEXT = 'signal acquired · 10.85° n · 76.27° e';

function SignalStatusHeader() {
  const [stage, setStage] = useState('acquiring'); // 'acquiring' | 'acquired'
  const [typedLen, setTypedLen] = useState(0);
  const [glitchSlice, setGlitchSlice] = useState('');
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      setStage('acquired');
      return undefined;
    }

    let cancelled = false;
    const timers = [];

    const makeGlitchString = (str) => {
      const chars = Array.from(str);
      for (let k = 0; k < Math.max(1, Math.floor(chars.length / 4)); k += 1) {
        const idx = Math.floor(Math.random() * chars.length);
        if (chars[idx] && chars[idx] !== ' ') {
          chars[idx] =
            SIGNAL_GLITCH_GLYPHS[Math.floor(Math.random() * SIGNAL_GLITCH_GLYPHS.length)];
        }
      }
      return chars.join('');
    };

    const pulseGlitch = (baseStr, ms = 140) => {
      if (cancelled || !baseStr) return;
      setIsGlitching(true);
      setGlitchSlice(makeGlitchString(baseStr));
      timers.push(
        setTimeout(() => {
          if (!cancelled) setIsGlitching(false);
        }, ms)
      );
    };

    const typeChar = (idx) => {
      if (cancelled) return;
      if (idx <= ACQUIRING_TEXT.length) {
        setTypedLen(idx);
        if (idx > 2 && (idx % 4 === 0 || idx === ACQUIRING_TEXT.length)) {
          pulseGlitch(ACQUIRING_TEXT.slice(0, idx), 130);
        }
        timers.push(setTimeout(() => typeChar(idx + 1), 58));
      } else {
        // Hold briefly with one last glitch burst before locking onto signal acquired
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            pulseGlitch(ACQUIRING_TEXT, 180);
          }, 260)
        );
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            setStage('acquired');
          }, 580)
        );
      }
    };

    timers.push(setTimeout(() => typeChar(1), 120));

    return () => {
      cancelled = true;
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const currentAcquiring = ACQUIRING_TEXT.slice(0, typedLen);

  return (
    <div
      className="font-mono-ui text-[10.5px] sm:text-[12.5px] tracking-[0.07em] whitespace-nowrap pointer-events-none select-none"
      style={{
        position: 'absolute',
        top: 28,
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'rgba(210, 214, 232, 0.78)',
      }}
    >
      {stage === 'acquiring' ? (
        <span className="relative inline-block">
          <span className={isGlitching ? 'glitch-base-active' : ''}>
            {currentAcquiring}
            <span className="opacity-75">_</span>
          </span>
          {isGlitching && glitchSlice && (
            <>
              <span aria-hidden="true" className="glitch-slice glitch-slice-top">
                {glitchSlice}
              </span>
              <span aria-hidden="true" className="glitch-slice glitch-slice-bottom">
                {glitchSlice}
              </span>
            </>
          )}
        </span>
      ) : (
        <ScrambleText text={ACQUIRED_TEXT} duration={700} flicker={true} />
      )}
    </div>
  );
}

// Single cosmic dust particle color matching DustBackground homepage particles
const PARTICLE_RGB = '224, 234, 255';

function randGaussian() {
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

const SEQUENCE_STEPS = [
  {
    lines: ["I'm Deva."],
    choreography: 'galacticArc',
    morphMs: 2550,
    holdMs: 1850,
    sizeScale: 1.04,
  },
  {
    lines: ['Software developer.', 'Building systems at imdeva.dev.'],
    choreography: 'vortexSwirl',
    morphMs: 2800,
    holdMs: 2100,
    sizeScale: 0.78,
  },
  {
    lines: ["You didn't find this place."],
    choreography: 'nebulaSweep',
    morphMs: 2750,
    holdMs: 1950,
    sizeScale: 0.86,
  },
  {
    lines: ['You were brought here.'],
    choreography: 'ribbonWind',
    morphMs: 2750,
    holdMs: 2050,
    sizeScale: 0.9,
  },
];

export default function SplashScreen({ onEnterChoice, onRevealStart, onComplete }) {
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState('gate'); // 'gate' | 'sequence' | 'revealing' | 'done'
  const [exiting, setExiting] = useState(false);

  const stateRef = useRef({
    phase: 'gate',
    stepIndex: -1,
    morphStart: 0,
    morphDuration: 1800,
    choreography: 'entryCoalesce',
    revealTriggered: false,
    particles: [],
    bgParticles: [],
    inflowDust: [],
    trail: [],
    mouse: { x: -9999, y: -9999, tx: -9999, ty: -9999, vx: 0, vy: 0, active: false },
    width: 0,
    height: 0,
    isHoveringInteractive: false,
    timers: [],
  });

  const buildTargetsForStep = useCallback((lines, sizeScale, isLogo = false) => {
    const { width, height } = stateRef.current;
    const baseFont = isLogo
      ? Math.min(Math.max(width * 0.09, 56), 124)
      : Math.min(Math.max(width * 0.068, 36), 94) * sizeScale;

    return sampleTextTargets(lines, {
      width,
      height,
      fontSize: baseFont,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      fontWeight: isLogo ? 600 : 500,
      lineHeight: 1.24,
      letterSpacing: isLogo ? -1.8 : -0.7,
      maxParticles: width < 640 ? 3600 : 6400,
      centerYOffset: isLogo ? -Math.min(58, height * 0.065) : 0,
    });
  }, []);

  const transitionToTargets = useCallback((targetData, choreography, durationMs) => {
    const s = stateRef.current;
    const pts = targetData.points;
    const pool = s.particles;
    const needed = Math.max(pool.length, pts.length);

    while (pool.length < needed) {
      pool.push({
        x: s.width * 0.5 + (Math.random() - 0.5) * s.width * 0.8,
        y: s.height * 0.5 + (Math.random() - 0.5) * s.height * 0.65,
        sx: s.width * 0.5,
        sy: s.height * 0.5,
        tx: s.width * 0.5,
        ty: s.height * 0.5,
        midX: null,
        midY: null,
        snx: Math.random(),
        sny: Math.random(),
        tnx: Math.random(),
        tny: Math.random(),
        size: 0.85 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        twinkle: 1.2 + Math.random() * 2.4,
        seedA: Math.random(),
        seedB: Math.random(),
        seedC: (Math.random() - 0.5) * 2,
        active: true,
      });
    }

    const indices = new Array(pts.length);
    for (let i = 0; i < pts.length; i += 1) indices[i] = i;
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }

    for (let i = 0; i < pool.length; i += 1) {
      const p = pool[i];
      p.sx = p.x;
      p.sy = p.y;
      p.midX = null;
      p.midY = null;
      p.snx = p.tnx ?? Math.random();
      p.sny = p.tny ?? Math.random();

      if (i < pts.length) {
        const pt = pts[indices[i]];
        p.tx = pt.x;
        p.ty = pt.y;
        p.tnx = pt.nx;
        p.tny = pt.ny;
        p.active = true;
      } else {
        p.tx = s.width * (0.05 + Math.random() * 0.9);
        p.ty = s.height * (0.1 + Math.random() * 0.8);
        p.tnx = Math.random();
        p.tny = Math.random();
        p.active = false;
      }
    }

    s.choreography = choreography;
    s.morphStart = performance.now();
    s.morphDuration = durationMs;
  }, []);

  const triggerReveal = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'revealing' || s.phase === 'done') return;

    s.timers.forEach((t) => clearTimeout(t));
    s.timers = [];

    s.phase = 'revealing';
    setPhase('revealing');
    s.choreography = 'twinVortex';
    s.morphStart = performance.now();
    s.morphDuration = 2600;
    transmissionAudio.playMorphWhoosh(1.25);

    s.particles.forEach((p) => {
      p.sx = p.x;
      p.sy = p.y;
      p.midX = null;
      p.midY = null;
      p.snx = p.tnx ?? 0.5;
    });

    s.timers.push(
      setTimeout(() => {
        if (!s.revealTriggered) {
          s.revealTriggered = true;
          onRevealStart?.();
        }
      }, 1150)
    );

    s.timers.push(
      setTimeout(() => {
        setExiting(true);
      }, 1650)
    );

    s.timers.push(
      setTimeout(() => {
        s.phase = 'done';
        setPhase('done');
        onComplete?.();
      }, 2600)
    );
  }, [onComplete, onRevealStart]);

  const runSequenceStep = useCallback(
    (idx) => {
      const s = stateRef.current;
      s.timers.forEach((t) => clearTimeout(t));
      s.timers = [];

      if (s.phase !== 'sequence') return;
      if (idx >= SEQUENCE_STEPS.length) {
        triggerReveal();
        return;
      }
      if (idx < 0) idx = 0;

      s.stepIndex = idx;
      const step = SEQUENCE_STEPS[idx];
      const target = buildTargetsForStep(step.lines, step.sizeScale, false);
      transitionToTargets(target, step.choreography, step.morphMs);
      transmissionAudio.playMorphWhoosh(idx === 0 ? 1.15 : 0.95);

      const timer = setTimeout(() => {
        runSequenceStep(idx + 1);
      }, step.morphMs + step.holdMs);
      s.timers.push(timer);
    },
    [buildTargetsForStep, transitionToTargets, triggerReveal]
  );

  const startSequence = useCallback(
    async (withSound) => {
      if (withSound) {
        await transmissionAudio.startWithSound('home');
      } else {
        transmissionAudio.startSilent();
      }
      onEnterChoice?.(withSound);

      const prefersReduced =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (prefersReduced) {
        onRevealStart?.();
        setExiting(true);
        setTimeout(() => onComplete?.(), 350);
        return;
      }

      const s = stateRef.current;
      if (s.phase !== 'gate') return;
      s.phase = 'sequence';
      setPhase('sequence');
      runSequenceStep(0);
    },
    [onComplete, onEnterChoice, onRevealStart, runSequenceStep]
  );

  const handleControlNext = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'gate') {
      startSequence(false);
    } else if (s.phase === 'sequence') {
      runSequenceStep(s.stepIndex + 1);
    }
  }, [runSequenceStep, startSequence]);

  const handleControlPrev = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'sequence') {
      if (s.stepIndex > 0) {
        runSequenceStep(s.stepIndex - 1);
      } else {
        // Return smoothly to logo gate if tuned backward from first step
        s.timers.forEach((t) => clearTimeout(t));
        s.timers = [];
        s.phase = 'gate';
        s.stepIndex = -1;
        setPhase('gate');
        const logo = buildTargetsForStep(['imdeva'], 1.0, true);
        transitionToTargets(logo, 'galacticArc', 1400);
      }
    }
  }, [buildTargetsForStep, runSequenceStep, transitionToTargets]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (stateRef.current.phase === 'revealing' || stateRef.current.phase === 'done') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleControlNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleControlPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleControlNext, handleControlPrev]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const s = stateRef.current;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const setupSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.width = w;
      s.height = h;
    };

    const buildBgParticles = () => {
      const w = s.width;
      const h = s.height;
      const count = Math.min(3400, Math.max(1600, Math.floor((w * h) / 380)));
      const list = [];

      for (let i = 0; i < count; i += 1) {
        const isAmbient = i < count * 0.22;
        let x;
        let y;
        let coreFactor = 0.28;

        if (isAmbient) {
          x = Math.random() * w;
          y = Math.random() * h;
        } else {
          const t = Math.pow(Math.random(), 0.72);
          const spineX = w * (0.08 + t * 0.98);
          const spineY =
            h * (0.94 - t * 0.78) + Math.sin(t * Math.PI * 1.6) * (h * 0.06);
          const spread = h * (0.07 + t * 0.27);
          const filament = Math.sin(t * 14 + (i % 5) * 1.7) * (spread * 0.22);
          const perp = randGaussian() * spread * 0.55 + filament;

          x = spineX + perp * 0.52 + (Math.random() - 0.5) * (w * 0.08);
          y = spineY + perp * 0.85;

          const distFromSpine = Math.abs(perp) / Math.max(1, spread);
          coreFactor = Math.max(
            0.18,
            Math.exp(-distFromSpine * distFromSpine * 1.6) * (0.35 + t * 0.75)
          );
        }

        list.push({
          x,
          y,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          driftSpeed: 2.0 + Math.random() * 5.0,
          driftAngle: -0.45 + (Math.random() - 0.5) * 0.5,
          size: 0.85 + Math.random() * 1.2,
          alpha: Math.min(0.62, (0.1 + Math.random() * 0.36) * (0.45 + coreFactor * 0.75)),
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.9 + Math.random() * 2.0,
        });
      }
      return list;
    };

    const spawnEdgeParticle = (randomInside = false) => {
      const w = s.width;
      const h = s.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      let x;
      let y;
      if (randomInside) {
        x = Math.random() * w;
        y = Math.random() * h;
      } else {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          x = -12 - Math.random() * 40;
          y = Math.random() * h;
        } else if (edge === 1) {
          x = w + 12 + Math.random() * 40;
          y = Math.random() * h;
        } else if (edge === 2) {
          x = Math.random() * w;
          y = -12 - Math.random() * 40;
        } else {
          x = Math.random() * w;
          y = h + 12 + Math.random() * 40;
        }
      }
      const angle = Math.atan2(cy - y, cx - x) + (Math.random() - 0.5) * 0.65;
      const speed = 16 + Math.random() * 34;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        ox: 0,
        oy: 0,
        rvx: 0,
        rvy: 0,
        size: 0.8 + Math.random() * 1.25,
        alpha: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.0 + Math.random() * 1.8,
      };
    };

    const buildInflowDust = () => {
      const count = Math.min(1100, Math.max(550, Math.floor((s.width * s.height) / 1150)));
      return Array.from({ length: count }, () => spawnEdgeParticle(true));
    };

    setupSize();
    s.bgParticles = buildBgParticles();
    s.inflowDust = buildInflowDust();

    const logoTargets = buildTargetsForStep(['imdeva'], 1.0, true);
    s.particles = logoTargets.points.map((pt) => ({
      x: s.width * 0.5 + (Math.random() - 0.5) * s.width * 0.85,
      y: s.height * 0.44 + (Math.random() - 0.5) * s.height * 0.65,
      sx: 0,
      sy: 0,
      tx: pt.x,
      ty: pt.y,
      midX: null,
      midY: null,
      snx: Math.random(),
      sny: Math.random(),
      tnx: pt.nx,
      tny: pt.ny,
      size: 0.85 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      twinkle: 1.2 + Math.random() * 2.4,
      seedA: Math.random(),
      seedB: Math.random(),
      seedC: (Math.random() - 0.5) * 2,
      active: true,
    }));
    s.particles.forEach((p) => {
      p.sx = p.x;
      p.sy = p.y;
    });
    s.choreography = 'entryCoalesce';
    s.morphStart = performance.now();
    s.morphDuration = prefersReduced ? 150 : 1850;

    const handleResize = () => {
      setupSize();
      s.bgParticles = buildBgParticles();
      s.inflowDust = buildInflowDust();
      if (s.phase === 'gate') {
        const refreshed = buildTargetsForStep(['imdeva'], 1.0, true);
        transitionToTargets(refreshed, 'entryCoalesce', 600);
      }
    };

    const handlePointerMove = (e) => {
      const dx = e.clientX - s.mouse.tx;
      const dy = e.clientY - s.mouse.ty;
      s.mouse.vx = Math.max(-600, Math.min(600, dx * 28));
      s.mouse.vy = Math.max(-600, Math.min(600, dy * 28));
      s.mouse.tx = e.clientX;
      s.mouse.ty = e.clientY;
      if (!s.mouse.active) {
        s.mouse.x = e.clientX;
        s.mouse.y = e.clientY;
      }
      s.mouse.active = true;

      const speed = Math.hypot(dx, dy);
      const count = Math.min(3, Math.max(1, Math.floor(speed / 10)));
      for (let i = 0; i < count; i += 1) {
        s.trail.push({
          x: e.clientX - dx * (i / count) + (Math.random() - 0.5) * 3,
          y: e.clientY - dy * (i / count) + (Math.random() - 0.5) * 3,
          vx: (Math.random() - 0.5) * 0.4 - dx * 0.015,
          vy: (Math.random() - 0.5) * 0.4 - dy * 0.015,
          life: 1.0,
          size: 0.9 + Math.random() * 1.1,
        });
      }
      if (s.trail.length > 42) s.trail.splice(0, s.trail.length - 42);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = null;
    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min(0.035, (now - lastTime) / 1000);
      lastTime = now;

      const { width, height } = s;
      const tSec = now * 0.001;

      const follow = 1 - Math.exp(-dt * 18);
      s.mouse.x += (s.mouse.tx - s.mouse.x) * follow;
      s.mouse.y += (s.mouse.ty - s.mouse.y) * follow;
      s.mouse.vx *= 0.88;
      s.mouse.vy *= 0.88;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);

      const coreGrad = ctx.createLinearGradient(
        width * 0.25,
        height * 0.85,
        width * 0.95,
        height * 0.15
      );
      coreGrad.addColorStop(0, 'rgba(130, 145, 210, 0)');
      coreGrad.addColorStop(0.52, 'rgba(145, 160, 220, 0.04)');
      coreGrad.addColorStop(0.82, 'rgba(180, 195, 240, 0.065)');
      coreGrad.addColorStop(1, 'rgba(120, 135, 200, 0.015)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, width, height);

      const cursorRadius = 92;
      const cursorRadiusSq = cursorRadius * cursorRadius;

      // 1. Moving website-style cosmic background dust particles
      for (let i = 0; i < s.bgParticles.length; i += 1) {
        const b = s.bgParticles[i];
        if (!prefersReduced) {
          b.phase += dt * b.twinkleSpeed;
          b.x += Math.cos(b.driftAngle) * b.driftSpeed * dt;
          b.y += Math.sin(b.driftAngle) * b.driftSpeed * dt;
          if (b.x > width + 40) b.x = -30;
          if (b.y < -40) b.y = height + 30;

          if (s.mouse.active) {
            const dx = b.x + b.ox - s.mouse.x;
            const dy = b.y + b.oy - s.mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < cursorRadiusSq && d2 > 0.5) {
              const dist = Math.sqrt(d2);
              const nx = dx / dist;
              const ny = dy / dist;
              const falloff = 1 - dist / cursorRadius;
              b.vx += (nx * 220 + s.mouse.vx * 0.22) * falloff * dt * 4;
              b.vy += (ny * 220 + s.mouse.vy * 0.22) * falloff * dt * 4;
            }
          }
          b.ox += b.vx * dt - b.ox * 2.2 * dt;
          b.oy += b.vy * dt - b.oy * 2.2 * dt;
          b.vx *= 0.91;
          b.vy *= 0.91;
        }
        const twinkle = 0.68 + 0.32 * Math.sin(b.phase);
        ctx.fillStyle = `rgba(${PARTICLE_RGB}, ${b.alpha * twinkle})`;
        ctx.fillRect(b.x + b.ox, b.y + b.oy, b.size, b.size);
      }

      // 2. Outer-edge inflow moving background dust particles
      const cx = width * 0.5;
      const cy = height * 0.5;
      for (let i = 0; i < s.inflowDust.length; i += 1) {
        const d = s.inflowDust[i];
        if (!prefersReduced) {
          d.phase += dt * d.twinkleSpeed;
          d.x += d.vx * dt;
          d.y += d.vy * dt;

          const distCenterSq = (d.x - cx) * (d.x - cx) + (d.y - cy) * (d.y - cy);
          if (
            distCenterSq < 4200 ||
            d.x < -70 ||
            d.x > width + 70 ||
            d.y < -70 ||
            d.y > height + 70
          ) {
            const fresh = spawnEdgeParticle(false);
            d.x = fresh.x;
            d.y = fresh.y;
            d.vx = fresh.vx;
            d.vy = fresh.vy;
            d.ox = 0;
            d.oy = 0;
          }

          if (s.mouse.active) {
            const dx = d.x + d.ox - s.mouse.x;
            const dy = d.y + d.oy - s.mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < cursorRadiusSq && d2 > 0.5) {
              const dist = Math.sqrt(d2);
              const nx = dx / dist;
              const ny = dy / dist;
              const falloff = 1 - dist / cursorRadius;
              d.rvx += (nx * 220 + s.mouse.vx * 0.22) * falloff * dt * 4;
              d.rvy += (ny * 220 + s.mouse.vy * 0.22) * falloff * dt * 4;
            }
          }
          d.ox += d.rvx * dt - d.ox * 2.2 * dt;
          d.oy += d.rvy * dt - d.oy * 2.2 * dt;
          d.rvx *= 0.91;
          d.rvy *= 0.91;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(d.phase);
        ctx.fillStyle = `rgba(${PARTICLE_RGB}, ${d.alpha * twinkle})`;
        ctx.fillRect(d.x + d.ox, d.y + d.oy, d.size, d.size);
      }

      // 3. Splash typography & continuous burst dust particles
      const elapsed = now - s.morphStart;
      const rawP = clamp01(elapsed / Math.max(1, s.morphDuration));
      const minDim = Math.min(width, height);

      for (let i = 0; i < s.particles.length; i += 1) {
        const p = s.particles[i];
        const choreo = s.choreography;

        if (choreo === 'twinVortex') {
          const stagger = p.snx * 0.22;
          const lp = clamp01((rawP - stagger) / (1 - 0.22));
          const pole1X = width * 0.24;
          const pole1Y = height * 0.58;
          const pole2X = width * 0.76;
          const pole2Y = height * 0.5;

          const goesRight = p.snx > 0.48 || (p.snx > 0.35 && p.seedA > 0.5);
          const px = goesRight ? pole2X : pole1X;
          const py = goesRight ? pole2Y : pole1Y;
          const spreadOut = Math.pow(p.seedB, 0.7) * minDim * 0.38;

          if (lp < 0.52) {
            const k = Math.pow(lp / 0.52, 1.35);
            const bell = Math.sin(k * Math.PI);
            const curl = fluidCurl(p.sx, p.sy, tSec * 1.6);
            const angle = p.seedA * Math.PI * 2 + k * (goesRight ? -5.0 : 5.0);
            const radius = bell * spreadOut;
            const bridgePull = bell * (goesRight ? -110 : 110) * p.seedB;
            p.x =
              p.sx +
              (px - p.sx) * k +
              Math.cos(angle) * radius * 1.3 +
              curl.vx * 48 * bell +
              bridgePull;
            p.y =
              p.sy +
              (py - p.sy) * k +
              Math.sin(angle) * radius * 0.95 +
              curl.vy * 42 * bell;
          } else {
            if (p.midX === null) {
              p.midX = p.x;
              p.midY = p.y;
            }
            const u = (lp - 0.52) / 0.48;
            const ek = u * (1.2 - 0.2 * u);
            const outAngle = Math.atan2(p.midY - cy, p.midX - cx) + (goesRight ? -1.1 : 1.1) * ek;
            const burst = (0.28 + p.seedA * 1.45) * Math.max(width, height) * 0.72 * ek;
            p.x = p.midX + Math.cos(outAngle) * burst;
            p.y = p.midY + Math.sin(outAngle) * burst;
          }

          const fadeOut = rawP > 0.62 ? 1 - clamp01((rawP - 0.62) / 0.38) : 1;
          const alpha = (p.active ? 0.85 : 0.25) * fadeOut;
          if (alpha > 0.01) {
            ctx.fillStyle = `rgba(${PARTICLE_RGB}, ${alpha})`;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
          continue;
        }

        if (rawP < 1) {
          let nx = p.sx;
          let ny = p.sy;

          if (choreo === 'entryCoalesce') {
            const delay = p.seedA * 0.22;
            const lp = clamp01((rawP - delay) / (1 - 0.22));
            const k = easeOutQuart(lp);
            const swirlAng = (1 - k) * (1.8 + p.seedB * 1.6);
            const dx = p.sx - cx;
            const dy = p.sy - cy;
            const rx = dx * Math.cos(swirlAng) - dy * Math.sin(swirlAng);
            const ry = dx * Math.sin(swirlAng) + dy * Math.cos(swirlAng);
            nx = p.tx + (cx + rx - p.tx) * (1 - k);
            ny = p.ty + (cy + ry - p.ty) * (1 - k);
          } else if (choreo === 'galacticArc') {
            const stagger = p.snx * 0.18;
            const lp = clamp01((rawP - stagger) / (1 - 0.18));
            const k = easeInOutCubic(lp);
            const arc = Math.sin(lp * Math.PI);
            const curl = fluidCurl(p.sx + lp * 190, p.sy, tSec);

            const scatter = Math.pow(p.seedB, 0.72);
            const arcPeakX =
              cx + (p.tnx - 0.5) * width * 0.86 + p.seedC * width * 0.16;
            const arcPeakY =
              cy -
              minDim * (0.1 + 0.22 * Math.sin(p.tnx * Math.PI)) +
              (p.seedA - 0.5) * height * 0.42 * (0.4 + scatter);

            const baseX = p.sx + (p.tx - p.sx) * k;
            const baseY = p.sy + (p.ty - p.sy) * k;
            nx = baseX * (1 - arc * 0.9) + arcPeakX * (arc * 0.9) + curl.vx * 78 * arc;
            ny = baseY * (1 - arc * 0.9) + arcPeakY * (arc * 0.9) + curl.vy * 68 * arc;
          } else if (choreo === 'vortexSwirl') {
            const stagger = p.snx * 0.16;
            const lp = clamp01((rawP - stagger) / (1 - 0.16));
            const k = easeInOutCubic(lp);
            const mid = Math.sin(lp * Math.PI);
            const curl = fluidCurl(p.sx, p.sy, tSec * 1.4);

            const vxCenter = cx + width * 0.08;
            const vyCenter = cy + height * 0.02;
            const spiralAngle = p.seedA * Math.PI * 2 + lp * 5.2;
            const spiralR =
              minDim * (0.04 + 0.54 * Math.pow(p.seedB, 1.05)) * (0.3 + 0.7 * mid);

            const vortexX = vxCenter + Math.cos(spiralAngle) * spiralR * 1.55 + curl.vx * 48 * mid;
            const vortexY = vyCenter + Math.sin(spiralAngle) * spiralR * 0.95 + curl.vy * 42 * mid;

            const baseX = p.sx + (p.tx - p.sx) * k;
            const baseY = p.sy + (p.ty - p.sy) * k;
            nx = baseX * (1 - mid * 0.94) + vortexX * (mid * 0.94);
            ny = baseY * (1 - mid * 0.94) + vortexY * (mid * 0.94);
          } else if (choreo === 'nebulaSweep') {
            const stagger = p.snx * 0.2;
            const lp = clamp01((rawP - stagger) / (1 - 0.2));
            const k = easeInOutCubic(lp);
            const arc = Math.sin(lp * Math.PI);
            const curl = fluidCurl(p.sx, p.sy, tSec * 1.3);

            const cloudX =
              cx +
              (p.snx - 0.44) * width * 0.76 +
              Math.sin(lp * Math.PI) * width * 0.12 +
              p.seedC * width * 0.18;
            const cloudY =
              cy -
              Math.sin(lp * Math.PI * 0.9) * height * 0.08 +
              (p.seedB - 0.5) * height * 0.62;
            const bandY = cy + (p.tny - 0.5) * 28;

            const baseX = p.sx + (p.tx - p.sx) * k;
            const baseY = p.sy + (p.ty - p.sy) * k;
            const blendCloud = arc * (lp < 0.72 ? 0.94 : 0.45);
            nx = baseX * (1 - blendCloud) + cloudX * blendCloud + curl.vx * 82 * arc;
            ny =
              baseY * (1 - blendCloud) +
              (lp > 0.68 ? bandY : cloudY) * blendCloud +
              curl.vy * 68 * arc;
          } else if (choreo === 'ribbonWind') {
            const stagger = p.snx * 0.25;
            const lp = clamp01((rawP - stagger) / (1 - 0.25));
            const k = easeInOutCubic(lp);
            const arc = Math.sin(lp * Math.PI);
            const curl = fluidCurl(p.sx, p.sy, tSec * 1.4);

            const waveX = cx + (p.tnx - 0.5) * width * 0.84 + Math.sin(lp * Math.PI) * 110;
            const waveLift = Math.sin(p.snx * Math.PI * 1.4 - lp * 2.2) * height * 0.22;
            const wingTail = p.snx > 0.6 ? -(p.snx - 0.6) * height * 0.62 * arc : 0;
            const waveY =
              cy + waveLift + wingTail + (p.seedB - 0.5) * height * 0.46 * (1 - lp * 0.45);

            const beamWeight =
              lp > 0.66 && lp < 0.9
                ? Math.sin(((lp - 0.66) / 0.24) * Math.PI) * 0.78
                : 0;
            const beamY = cy + (p.tny - 0.5) * 18;

            const baseX = p.sx + (p.tx - p.sx) * k;
            const baseY = p.sy + (p.ty - p.sy) * k;

            nx = baseX * (1 - arc * 0.88) + waveX * (arc * 0.88) + curl.vx * 64 * arc;
            ny = baseY * (1 - arc * 0.88) + waveY * (arc * 0.88) + curl.vy * 54 * arc;
            ny = ny * (1 - beamWeight) + beamY * beamWeight;
          }

          p.x = nx;
          p.y = ny;

          if (!p.active && rawP > 0.85) continue;

          const alpha = p.active ? 0.84 : 0.24;
          ctx.fillStyle = `rgba(${PARTICLE_RGB}, ${alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        } else {
          if (!p.active) continue;

          const jitterX = Math.sin(tSec * p.twinkle + p.phase) * 0.45;
          const jitterY = Math.cos(tSec * (p.twinkle * 0.9) + p.phase * 1.3) * 0.45;

          let targetX = p.tx + jitterX;
          let targetY = p.ty + jitterY;

          if (s.mouse.active) {
            const mdx = p.x - s.mouse.x;
            const mdy = p.y - s.mouse.y;
            const distSq = mdx * mdx + mdy * mdy;
            const radius = 78;
            if (distSq < radius * radius && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = ((radius - dist) / radius) * 16;
              targetX += (mdx / dist) * force;
              targetY += (mdy / dist) * force;
            }
          }

          p.x += (targetX - p.x) * 0.2;
          p.y += (targetY - p.y) * 0.2;

          const twinkle = 0.72 + 0.28 * Math.sin(tSec * p.twinkle + p.phase);
          ctx.fillStyle = `rgba(${PARTICLE_RGB}, ${twinkle})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }

      // 4. Cursor trail & focal starlight pointer dot
      for (let i = s.trail.length - 1; i >= 0; i -= 1) {
        const tr = s.trail[i];
        tr.x += tr.vx;
        tr.y += tr.vy;
        tr.life -= 0.036;
        if (tr.life <= 0) {
          s.trail.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${PARTICLE_RGB}, ${tr.life * 0.48})`;
        ctx.fillRect(tr.x, tr.y, tr.size, tr.size);
      }

      if (s.mouse.active) {
        const glowRadius = s.isHoveringInteractive ? 17 : 14;
        const glow = ctx.createRadialGradient(
          s.mouse.x,
          s.mouse.y,
          0,
          s.mouse.x,
          s.mouse.y,
          glowRadius
        );
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
        glow.addColorStop(0.28, `rgba(${PARTICLE_RGB}, 0.28)`);
        glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.mouse.x, s.mouse.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      s.timers.forEach((t) => clearTimeout(t));
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [buildTargetsForStep, transitionToTargets]);

  if (phase === 'done') return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: exiting ? 'transparent' : '#050507',
        opacity: exiting ? 0 : 1,
        transition: 'opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1), background 0.95s ease',
        pointerEvents: exiting ? 'none' : 'auto',
        cursor: 'none',
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {phase !== 'gate' && (
        <>
          <BootStatusLog visible={!exiting} />

          <TransmissionLog
            visible={!exiting}
            phase={phase}
            onNext={handleControlNext}
            onPrev={handleControlPrev}
            onSkip={triggerReveal}
            onHoverChange={(hovering) => {
              stateRef.current.isHoveringInteractive = hovering;
            }}
          />
        </>
      )}

      {phase === 'gate' && (
        <>
          <SignalStatusHeader />
          <div
            style={{
              position: 'absolute',
              top: '52%',
              left: '50%',
              transform: 'translate(-50%, 10px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 34,
              textAlign: 'center',
            }}
          >
            <div
              className="font-mono-ui"
              style={{
                fontSize: '13px',
                letterSpacing: '0.09em',
                color: 'rgba(195, 200, 222, 0.74)',
              }}
            >
              <ScrambleText
                text="incoming transmission_"
                delay={200}
                duration={900}
                flicker={true}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                fontSize: '15px',
                fontWeight: 500,
                letterSpacing: '0.01em',
              }}
              onMouseEnter={() => {
                stateRef.current.isHoveringInteractive = true;
              }}
              onMouseLeave={() => {
                stateRef.current.isHoveringInteractive = false;
              }}
            >
              <button
                type="button"
                onClick={() => startSequence(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(240, 242, 252, 0.94)',
                  cursor: 'none',
                  fontSize: '15px',
                  fontWeight: 500,
                  padding: '6px 4px',
                  transition: 'color 0.2s ease, text-shadow 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.textShadow = '0 0 12px rgba(255,255,255,0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'rgba(240, 242, 252, 0.94)';
                  e.currentTarget.style.textShadow = 'none';
                }}
              >
                Enter with sound
              </button>

              <span style={{ color: 'rgba(150, 154, 172, 0.35)', fontSize: '15px' }}>|</span>

              <button
                type="button"
                onClick={() => startSequence(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(190, 195, 212, 0.72)',
                  cursor: 'none',
                  fontSize: '15px',
                  fontWeight: 500,
                  padding: '6px 4px',
                  transition: 'color 0.2s ease, text-shadow 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.textShadow = '0 0 12px rgba(255,255,255,0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'rgba(190, 195, 212, 0.72)';
                  e.currentTarget.style.textShadow = 'none';
                }}
              >
                Enter in silence
              </button>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 32,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '12.5px',
              color: 'rgba(175, 180, 200, 0.68)',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            <Headphones size={14} strokeWidth={1.6} style={{ opacity: 0.75 }} />
            <ScrambleText
              text="Headphones on. The signal is faint."
              delay={450}
              duration={950}
              flicker={true}
            />
          </div>
        </>
      )}
    </div>
  );
}
