import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  isFlame: boolean;
  life: number;
  maxLife: number;
}

interface WeaponSilhouette {
  x: number;
  y: number;
  size: number;
  rotation: number;
  opacity: number;
  type: number;
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Particle[] = [];
    let weapons: WeaponSilhouette[] = [];
    let time = 0;

    const flameColors = [
      'rgba(255, 69, 0, ',
      'rgba(255, 107, 53, ',
      'rgba(220, 38, 38, ',
      'rgba(255, 140, 0, ',
      'rgba(255, 200, 50, ',
      'rgba(139, 0, 0, ',
    ];

    const sparkColors = [
      'rgba(255, 215, 0, ',
      'rgba(255, 140, 0, ',
      'rgba(255, 69, 0, ',
    ];

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initWeapons();
    }

    function initWeapons() {
      weapons = [];
      const w = canvas!.width;
      const h = canvas!.height;
      // Add weapon silhouettes at edges
      for (let i = 0; i < 5; i++) {
        weapons.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.8,
          size: 40 + Math.random() * 60,
          rotation: (Math.random() - 0.5) * 0.4,
          opacity: 0.03 + Math.random() * 0.04,
          type: Math.floor(Math.random() * 3),
        });
      }
    }

    function createParticles() {
      particles = [];
      const count = Math.min(80, Math.floor((canvas!.width * canvas!.height) / 12000));
      for (let i = 0; i < count; i++) {
        const isFlame = Math.random() > 0.6;
        particles.push({
          x: Math.random() * canvas!.width,
          y: Math.random() * canvas!.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: isFlame ? -Math.random() * 1.5 - 0.5 : (Math.random() - 0.5) * 0.3,
          size: isFlame ? Math.random() * 3 + 1 : Math.random() * 1.5 + 0.5,
          opacity: Math.random() * 0.6 + 0.1,
          color: isFlame ? flameColors[Math.floor(Math.random() * flameColors.length)] : sparkColors[Math.floor(Math.random() * sparkColors.length)],
          isFlame,
          life: 0,
          maxLife: isFlame ? 100 + Math.random() * 200 : 999999,
        });
      }
    }

    function drawWeaponShape(w: WeaponSilhouette) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.rotation);
      ctx.globalAlpha = w.opacity * (0.7 + 0.3 * Math.sin(time * 0.001 + w.x));
      ctx.strokeStyle = 'rgba(255, 69, 0, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = 'rgba(255, 69, 0, 0.3)';
      ctx.shadowBlur = 8;

      const s = w.size;
      // Draw rifle silhouette
      ctx.beginPath();
      // Stock
      ctx.moveTo(-s * 0.8, s * 0.1);
      ctx.lineTo(-s * 0.5, -s * 0.05);
      ctx.lineTo(-s * 0.5, s * 0.15);
      ctx.lineTo(-s * 0.8, s * 0.2);
      ctx.closePath();
      ctx.stroke();

      // Body
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, 0);
      ctx.lineTo(s * 0.6, -s * 0.02);
      ctx.lineTo(s * 0.6, s * 0.08);
      ctx.lineTo(-s * 0.5, s * 0.1);
      ctx.closePath();
      ctx.stroke();

      // Barrel
      ctx.beginPath();
      ctx.moveTo(s * 0.6, 0);
      ctx.lineTo(s * 0.9, -s * 0.01);
      ctx.stroke();

      // Magazine
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, s * 0.08);
      ctx.lineTo(-s * 0.05, s * 0.3);
      ctx.lineTo(s * 0.05, s * 0.3);
      ctx.lineTo(s * 0.1, s * 0.08);
      ctx.closePath();
      ctx.stroke();

      ctx.restore();
    }

    function draw() {
      if (!ctx || !canvas) return;
      time++;

      // Fade effect for trails
      ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw weapons
      weapons.forEach((w) => {
        drawWeaponShape(w);
      });

      // Draw and update particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        if (p.isFlame) {
          p.vx += (Math.random() - 0.5) * 0.1;
          p.size *= 0.998;
        }

        // Wrap around
        if (p.x < -20) p.x = canvas!.width + 20;
        if (p.x > canvas!.width + 20) p.x = -20;
        if (p.y < -20) {
          if (p.isFlame) {
            p.y = canvas!.height + 20;
            p.life = 0;
            p.size = Math.random() * 3 + 1;
          } else {
            p.y = canvas!.height + 20;
          }
        }
        if (p.y > canvas!.height + 20) p.y = -20;

        // Reset flame particles
        if (p.isFlame && p.life > p.maxLife) {
          p.y = canvas!.height + 20;
          p.life = 0;
          p.size = Math.random() * 3 + 1;
        }

        const lifeRatio = p.isFlame ? Math.max(0, 1 - p.life / p.maxLife) : 1;
        const currentOpacity = p.opacity * lifeRatio;

        if (currentOpacity > 0.01) {
          const gradient = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
          gradient.addColorStop(0, p.color + currentOpacity + ')');
          gradient.addColorStop(0.5, p.color + (currentOpacity * 0.5) + ')');
          gradient.addColorStop(1, p.color + '0)');

          ctx!.beginPath();
          ctx!.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          ctx!.fillStyle = gradient;
          ctx!.fill();

          // Flame flicker effect
          if (p.isFlame && Math.random() > 0.95) {
            ctx!.beginPath();
            ctx!.arc(p.x + (Math.random() - 0.5) * 4, p.y - p.size * 2, p.size * 1.5, 0, Math.PI * 2);
            ctx!.fillStyle = `rgba(255, 200, 50, ${currentOpacity * 0.3})`;
            ctx!.fill();
          }
        }
      });

      // Draw connections (sparks only)
      for (let i = 0; i < particles.length; i++) {
        if (particles[i].isFlame) continue;
        for (let j = i + 1; j < particles.length; j++) {
          if (particles[j].isFlame) continue;
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 100) {
            ctx!.beginPath();
            ctx!.moveTo(particles[i].x, particles[i].y);
            ctx!.lineTo(particles[j].x, particles[j].y);
            ctx!.strokeStyle = `rgba(255, 69, 0, ${0.06 * (1 - dist / 100)})`;
            ctx!.lineWidth = 0.5;
            ctx!.stroke();
          }
        }
      }

      // Occasional fire burst
      if (Math.random() > 0.98) {
        const burstX = Math.random() * canvas!.width;
        const burstY = canvas!.height + 10;
        for (let k = 0; k < 5; k++) {
          particles.push({
            x: burstX + (Math.random() - 0.5) * 30,
            y: burstY,
            vx: (Math.random() - 0.5) * 1,
            vy: -Math.random() * 2 - 1,
            size: Math.random() * 4 + 2,
            opacity: Math.random() * 0.5 + 0.2,
            color: flameColors[Math.floor(Math.random() * flameColors.length)],
            isFlame: true,
            life: 0,
            maxLife: 80 + Math.random() * 100,
          });
        }
        // Remove old particles
        if (particles.length > 120) {
          particles = particles.filter((p) => p.life < p.maxLife).slice(-100);
        }
      }

      animationId = requestAnimationFrame(draw);
    }

    resize();
    createParticles();
    draw();

    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
