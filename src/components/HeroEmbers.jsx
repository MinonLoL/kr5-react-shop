import React, { useEffect, useRef } from 'react';

export function HeroEmbers({ heroRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const hero = heroRef?.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 28;

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(randomY) {
      return {
        x: Math.random() * (width || 800),
        y: randomY ? Math.random() * (height || 400) : (height || 400) + 10,
        r: 1 + Math.random() * 2.2,
        vy: 0.25 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      };
    }

    resize();
    for (let i = 0; i < COUNT; i++) {
      particles.push(createParticle(true));
    }

    window.addEventListener('resize', resize, { passive: true });

    let animId = null;
    function tick() {
      if (!document.hidden && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.y -= p.vy;
          p.phase += 0.025;
          p.x += p.vx + Math.sin(p.phase) * 0.22;

          if (p.y < -12 || p.x < -15 || p.x > width + 15) {
            particles[i] = createParticle(false);
            continue;
          }

          const pulse = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(3)})`;
          ctx.shadowColor = 'rgba(245, 158, 11, 0.8)';
          ctx.shadowBlur = 8;
          ctx.fill();
        }
      }
      animId = window.requestAnimationFrame(tick);
    }

    animId = window.requestAnimationFrame(tick);

    function handleVisibility() {
      if (document.hidden && animId) {
        window.cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !animId) {
        animId = window.requestAnimationFrame(tick);
      }
    }
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [heroRef]);

  return <canvas ref={canvasRef} className="hero__embers" id="hero-embers" aria-hidden="true" />;
}
