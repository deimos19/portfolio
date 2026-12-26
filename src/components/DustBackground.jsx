import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

function randGaussian() {
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Galactic micro-particle field matching the exact size, color, and crispness
 * of section burst particles. Responds to cursor touch and flows inward/outward
 * in sync with section aurora transitions (with zero large bubbles).
 */
export default function DustBackground({ transitionPhase = 'idle', direction = 1 }) {
  const { theme } = useTheme();
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);
  const phaseRef = useRef(transitionPhase);
  const dirRef = useRef(direction);

  themeRef.current = theme;
  phaseRef.current = transitionPhase;
  dirRef.current = direction;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let last = performance.now();
    let auroraBlend = 0;

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      tx: width * 0.5,
      ty: height * 0.5,
      vx: 0,
      vy: 0,
      active: false,
    };

    const buildParticles = () => {
      const count = Math.min(4200, Math.max(2000, Math.floor((width * height) / 310)));
      const list = [];
      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let i = 0; i < count; i += 1) {
        const isAmbient = i < count * 0.16;
        let x;
        let y;
        let coreFactor = 0.3;

        if (isAmbient) {
          x = Math.random() * width;
          y = Math.random() * height;
          coreFactor = 0.28;
        } else {
          const t = Math.pow(Math.random(), 0.72);
          const spineX = width * (0.08 + t * 0.98);
          const spineY =
            height * (0.94 - t * 0.78) + Math.sin(t * Math.PI * 1.6) * (height * 0.06);

          const spread = height * (0.07 + t * 0.27);
          const filament = Math.sin(t * 14 + (i % 5) * 1.7) * (spread * 0.22);
          const perp = randGaussian() * spread * 0.55 + filament;

          x = spineX + perp * 0.52 + (Math.random() - 0.5) * (width * 0.08);
          y = spineY + perp * 0.85;

          const distFromSpine = Math.abs(perp) / Math.max(1, spread);
          coreFactor = Math.max(
            0.18,
            Math.exp(-distFromSpine * distFromSpine * 1.6) * (0.35 + t * 0.75)
          );
        }

        const normX = (x - cx) / Math.max(1, width);
        const auroraX = cx + (x - cx) * 0.58 + (Math.random() - 0.5) * 44;
        const auroraY =
          cy +
          (y - cy) * 0.22 +
          Math.sin(normX * Math.PI * 2.2) * (height * 0.13) +
          (Math.random() - 0.5) * 42;

        // Exact same tiny particle sizing (0.85px - 2.05px) as DustStage word particles
        const size = 0.85 + Math.random() * 1.2;
        const tintRoll = Math.random();

        list.push({
          homeX: x,
          homeY: y,
          auroraX,
          auroraY,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          driftSpeed: 2.0 + Math.random() * 5.0,
          driftAngle: -0.45 + (Math.random() - 0.5) * 0.5,
          size,
          tintRoll,
          alpha: Math.min(0.88, (0.14 + Math.random() * 0.56) * (0.45 + coreFactor * 0.82)),
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.9 + Math.random() * 2.0,
          waveAmp: 6 + Math.random() * 14,
        });
      }
      return list;
    };

    let particles = buildParticles();

    // Outer-edge inflow dust particles: stream in from outside the viewport edges so
    // the perimeter never looks empty when core particles pull inward to center
    const spawnEdgeParticle = (randomInside = false) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      let x;
      let y;
      if (randomInside) {
        x = Math.random() * width;
        y = Math.random() * height;
      } else {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          x = -12 - Math.random() * 40;
          y = Math.random() * height;
        } else if (edge === 1) {
          x = width + 12 + Math.random() * 40;
          y = Math.random() * height;
        } else if (edge === 2) {
          x = Math.random() * width;
          y = -12 - Math.random() * 40;
        } else {
          x = Math.random() * width;
          y = height + 12 + Math.random() * 40;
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
        alpha: 0.16 + Math.random() * 0.44,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.0 + Math.random() * 1.8,
        tintRoll: Math.random(),
      };
    };

    const buildInflowDust = () => {
      const count = Math.min(1400, Math.max(700, Math.floor((width * height) / 950)));
      return Array.from({ length: count }, () => spawnEdgeParticle(true));
    };

    let inflowDust = buildInflowDust();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(width * dpr);
      canvas.height = Math.ceil(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      particles = buildParticles();
      inflowDust = buildInflowDust();
    };

    const onPointerMove = (e) => {
      const dx = e.clientX - pointer.tx;
      const dy = e.clientY - pointer.ty;
      pointer.vx = Math.max(-600, Math.min(600, dx * 28));
      pointer.vy = Math.max(-600, Math.min(600, dy * 28));
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const render = (now) => {
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;

      const isDark = themeRef.current === 'dark';
      const curPhase = phaseRef.current;
      const dir = dirRef.current >= 0 ? 1 : -1;

      // Sync background aurora blend directly with section burst/reform phases
      const targetBlend = curPhase === 'aurora-in' || curPhase === 'prepare' ? 1 : 0;
      const blendRate = curPhase === 'aurora-in' ? 2.1 : 1.7;
      auroraBlend += (targetBlend - auroraBlend) * Math.min(1, dt * blendRate);

      const follow = 1 - Math.exp(-dt * 18);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      pointer.vx *= 0.88;
      pointer.vy *= 0.88;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Faint diagonal nebula band glow
      const coreGrad = ctx.createLinearGradient(width * 0.25, height * 0.85, width * 0.95, height * 0.15);
      if (isDark) {
        coreGrad.addColorStop(0, 'rgba(130, 145, 210, 0)');
        coreGrad.addColorStop(0.52, 'rgba(145, 160, 220, 0.045)');
        coreGrad.addColorStop(0.82, 'rgba(180, 195, 240, 0.075)');
        coreGrad.addColorStop(1, 'rgba(120, 135, 200, 0.02)');
      } else {
        coreGrad.addColorStop(0, 'rgba(30, 40, 65, 0)');
        coreGrad.addColorStop(0.55, 'rgba(30, 40, 65, 0.03)');
        coreGrad.addColorStop(0.85, 'rgba(30, 40, 65, 0.05)');
        coreGrad.addColorStop(1, 'rgba(30, 40, 65, 0.015)');
      }
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, width, height);

      const cursorRadius = 92;
      const cursorRadiusSq = cursorRadius * cursorRadius;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.phase += dt * p.twinkleSpeed;
          const stepBoost = 1 + auroraBlend * 3.5;
          const dxDrift = Math.cos(p.driftAngle) * p.driftSpeed * stepBoost * dt;
          const dyDrift = Math.sin(p.driftAngle) * p.driftSpeed * stepBoost * dt;
          p.homeX += dxDrift;
          p.homeY += dyDrift;
          p.auroraX += dxDrift * 0.45;
          p.auroraY += dyDrift * 0.25;

          if (p.homeX > width + 40) {
            p.homeX = -30;
            p.auroraX = width * 0.5 + (p.homeX - width * 0.5) * 0.58;
          }
          if (p.homeY < -40) {
            p.homeY = height + 30;
          }

          // Cursor touch repulsion on tiny particles
          if (pointer.active) {
            const curX = p.homeX + (p.auroraX - p.homeX) * auroraBlend + p.ox;
            const curY = p.homeY + (p.auroraY - p.homeY) * auroraBlend + p.oy;
            const dx = curX - pointer.x;
            const dy = curY - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < cursorRadiusSq && d2 > 0.5) {
              const dist = Math.sqrt(d2);
              const nx = dx / dist;
              const ny = dy / dist;
              const falloff = 1 - dist / cursorRadius;
              p.vx += (nx * 240 + pointer.vx * 0.25) * falloff * dt * 4;
              p.vy += (ny * 240 + pointer.vy * 0.25) * falloff * dt * 4;
            }
          }

          p.ox += p.vx * dt - p.ox * 2.2 * dt;
          p.oy += p.vy * dt - p.oy * 2.2 * dt;
          p.vx *= 0.91;
          p.vy *= 0.91;
        }

        const arcLift =
          auroraBlend > 0.005
            ? Math.sin(auroraBlend * Math.PI) * (22 * dir + Math.cos(p.phase) * p.waveAmp)
            : 0;
        const px = p.homeX + (p.auroraX - p.homeX) * auroraBlend + arcLift + p.ox;
        const py =
          p.homeY +
          (p.auroraY - p.homeY) * auroraBlend +
          Math.sin(p.phase) * p.waveAmp * 0.28 * auroraBlend +
          p.oy;

        const twinkle = 0.68 + 0.32 * Math.sin(p.phase);
        const alpha = Math.min(0.95, p.alpha * twinkle * (1 + auroraBlend * 0.45));

        if (isDark) {
          if (p.tintRoll < 0.35) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          } else if (p.tintRoll < 0.72) {
            ctx.fillStyle = `rgba(224, 234, 255, ${alpha})`;
          } else {
            ctx.fillStyle = `rgba(175, 190, 240, ${alpha})`;
          }
        } else {
          if (p.tintRoll < 0.45) {
            ctx.fillStyle = `rgba(14, 16, 22, ${alpha * 0.85})`;
          } else {
            ctx.fillStyle = `rgba(55, 64, 84, ${alpha * 0.78})`;
          }
        }

        // Exact same crisp tiny square particle shape as DustStage word particles
        ctx.fillRect(px, py, p.size, p.size);
      }

      // Outer-inflow dust particles streaming from outside edges toward center
      const inflowBoost = 1 + auroraBlend * 3.8;
      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let i = 0; i < inflowDust.length; i += 1) {
        const d = inflowDust[i];
        if (!prefersReducedMotion) {
          d.phase += dt * d.twinkleSpeed;
          d.x += d.vx * inflowBoost * dt;
          d.y += d.vy * inflowBoost * dt;

          // Respawn at outer viewport boundary once it reaches near the center core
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

          if (pointer.active) {
            const dx = d.x + d.ox - pointer.x;
            const dy = d.y + d.oy - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < cursorRadiusSq && d2 > 0.5) {
              const dist = Math.sqrt(d2);
              const nx = dx / dist;
              const ny = dy / dist;
              const falloff = 1 - dist / cursorRadius;
              d.rvx += (nx * 240 + pointer.vx * 0.25) * falloff * dt * 4;
              d.rvy += (ny * 240 + pointer.vy * 0.25) * falloff * dt * 4;
            }
          }

          d.ox += d.rvx * dt - d.ox * 2.2 * dt;
          d.oy += d.rvy * dt - d.oy * 2.2 * dt;
          d.rvx *= 0.91;
          d.rvy *= 0.91;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(d.phase);
        const alpha = Math.min(0.85, d.alpha * twinkle * (1 + auroraBlend * 0.6));
        if (isDark) {
          ctx.fillStyle =
            d.tintRoll < 0.4
              ? `rgba(255, 255, 255, ${alpha})`
              : `rgba(210, 224, 255, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(22, 26, 36, ${alpha * 0.82})`;
        }
        ctx.fillRect(d.x + d.ox, d.y + d.oy, d.size, d.size);
      }

      // Subtle focal pointer dot (tiny crisp starlight, not a huge bubble)
      if (!prefersReducedMotion && pointer.active) {
        const glowRadius = 14;
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, glowRadius);
        if (isDark) {
          glow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
          glow.addColorStop(0.28, 'rgba(225, 235, 255, 0.26)');
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else {
          glow.addColorStop(0, 'rgba(11, 11, 14, 0.72)');
          glow.addColorStop(0.28, 'rgba(11, 11, 14, 0.14)');
          glow.addColorStop(1, 'rgba(11, 11, 14, 0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    resize();
    raf = requestAnimationFrame(render);

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse 80% 75% at 62% 48%, rgba(28,32,48,0.18) 0%, rgba(5,5,7,0.92) 100%)'
              : 'radial-gradient(ellipse 80% 75% at 62% 48%, rgba(255,255,255,0.45) 0%, rgba(218,220,228,0.78) 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.045]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, transparent 0px, transparent 5px, rgba(255,255,255,0.08) 6px)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07] dark:opacity-[0.09] mix-blend-multiply dark:mix-blend-screen"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='dustNoise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23dustNoise)'/%3E%3C/svg%3E")`,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
