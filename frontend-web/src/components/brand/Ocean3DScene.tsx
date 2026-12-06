import React, { useEffect, useRef, useState } from 'react';
import { OceanBackground } from './CuteOrnaments';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import { playBubblePop, playSparkleChime } from '@/services/sound-effects';

interface Sphere3D {
  x: number;
  y: number;
  z: number;
  r: number;
  vy: number;
  vx: number;
  color: string;
  phase: number;
}

const COLORS = ['#63D6CE', '#A5A9F5', '#D8B4F8', '#5369D9', '#BFF7E6', '#35BDB5'];

function supportsInteractiveCanvas(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('2d'));
  } catch {
    return false;
  }
}

export const Ocean3DScene: React.FC = () => {
  const { reduceAnimations, showDecorations } = useLumiGuide();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackStatic, setFallbackStatic] = useState(false);

  useEffect(() => {
    if (reduceAnimations || !showDecorations) {
      setFallbackStatic(true);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !supportsInteractiveCanvas()) {
      setFallbackStatic(true);
      return;
    }
    setFallbackStatic(false);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFallbackStatic(true);
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 14 : 26;
    const spheres: Sphere3D[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.4 + (i % 5) * 0.16,
      r: 14 + (i % 4) * 11,
      vy: 0.2 + (i % 3) * 0.12,
      vx: (Math.random() - 0.5) * 0.18,
      color: COLORS[i % COLORS.length],
      phase: i * 0.7,
    }));

    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / Math.max(1, width) - 0.5) * 28;
      targetMouseY = (e.clientY / Math.max(1, height) - 0.5) * 22;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let rafId = 0;
    let t = 0;

    const render = () => {
      t += 0.015;
      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      for (const s of spheres) {
        s.y -= s.vy * s.z;
        s.x += s.vx + Math.sin(t + s.phase) * 0.14;
        if (s.y < -s.r * 2) {
          s.y = height + s.r * 2;
          s.x = Math.random() * width;
        }
        if (s.x < -s.r * 2) s.x = width + s.r;
        if (s.x > width + s.r * 2) s.x = -s.r;

        const px = s.x + mouseX * s.z;
        const py = s.y + mouseY * s.z;
        const radius = s.r * (0.75 + s.z * 0.45);

        const grad = ctx.createRadialGradient(
          px - radius * 0.32,
          py - radius * 0.32,
          radius * 0.08,
          px,
          py,
          radius,
        );
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
        grad.addColorStop(0.45, `${s.color}77`);
        grad.addColorStop(1, `${s.color}33`);

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = 'rgba(221, 245, 255, 0.72)';
        ctx.stroke();

        // Specular 3D gloss highlight
        ctx.beginPath();
        ctx.ellipse(px - radius * 0.3, py - radius * 0.3, radius * 0.22, radius * 0.12, -0.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [reduceAnimations, showDecorations]);

  if (fallbackStatic || !showDecorations) {
    return <OceanBackground />;
  }

  return (
    <>
      <OceanBackground />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-80"
      />
    </>
  );
};

export const InteractiveJellyBubbles: React.FC = () => {
  const [poppedIds, setPoppedIds] = useState<number[]>([]);

  const bubbles = [
    { id: 1, label: 'Aqua Bubble', gradient: 'from-white/80 via-[#63D6CE]/55 to-[#5369D9]/45', size: 'h-10 w-10' },
    { id: 2, label: 'Lavender Orb', gradient: 'from-white/80 via-[#D8B4F8]/60 to-[#A5A9F5]/45', size: 'h-8 w-8' },
    { id: 3, label: 'Pink Jelly', gradient: 'from-white/80 via-[#FFB6E1]/65 to-[#D8B4F8]/45', size: 'h-9 w-9' },
  ];

  const handlePop = (id: number) => {
    if (poppedIds.includes(id)) return;
    setPoppedIds((prev) => [...prev, id]);
    if (id === 2) {
      playSparkleChime();
    } else {
      playBubblePop();
    }
    window.setTimeout(() => {
      setPoppedIds((prev) => prev.filter((x) => x !== id));
    }, 650);
  };

  return (
    <div className="flex items-center gap-2.5" aria-label="Interactive 3D Ocean Jelly bubbles">
      {bubbles.map((b) => {
        const popped = poppedIds.includes(b.id);
        return (
          <button
            key={b.id}
            type="button"
            onClick={() => handlePop(b.id)}
            aria-label={`Pop ${b.label}`}
            title={`Click to pop ${b.label}`}
            className={`relative rounded-full border border-white/70 bg-gradient-to-br ${b.gradient} ${b.size} shadow-md backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-90 ${
              popped ? 'scale-150 opacity-0' : 'opacity-95 lumi-float'
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute left-1.5 top-1.5 h-2 w-3 -rotate-12 rounded-full bg-white/85"
            />
          </button>
        );
      })}
    </div>
  );
};
