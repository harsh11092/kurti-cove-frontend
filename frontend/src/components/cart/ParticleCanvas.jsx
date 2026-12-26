
"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const ParticleCanvas = forwardRef(function ParticleCanvas(_, ref) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const ringsRef = useRef([]);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;

      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawSpark = (c, size) => {
      c.beginPath();

      const inner = size * 0.28;

      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? size : inner;
        const a = (i * Math.PI) / 4;

        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;

        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }

      c.closePath();
      c.fill();
    };

    const drawDiamond = (c, size) => {
      c.beginPath();
      c.moveTo(0, -size * 1.15);
      c.lineTo(size * 0.68, 0);
      c.lineTo(0, size * 1.15);
      c.lineTo(-size * 0.68, 0);
      c.closePath();
      c.fill();
    };

    const loop = (now) => {
      const dt = lastTimeRef.current
        ? Math.min((now - lastTimeRef.current) / 1000, 0.04)
        : 0.016;

      lastTimeRef.current = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Expanding sheen rings
      const rings = ringsRef.current;

      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];

        ring.radius +=
          (ring.maxRadius - ring.radius) * Math.min(1, dt * 6.2);

        ring.alpha -= dt * 1.55;

        if (ring.alpha <= 0.01) {
          rings.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth;

        ctx.beginPath();
        ctx.ellipse(
          ring.x,
          ring.y,
          ring.radius,
          ring.radius * 0.34,
          0,
          0,
          Math.PI * 2
        );

        ctx.stroke();
        ctx.restore();
      }

      // Physics particles
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];

        p.life += dt;

        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }

        const dragFactor = Math.pow(p.drag, dt * 60);

        p.vx *= dragFactor;
        p.vy *= dragFactor;
        p.vy += p.gravity * dt;

        p.x +=
          p.vx * dt +
          Math.sin(p.life * 6 + p.twinklePhase) * 14 * dt;

        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        const progress = p.life / p.maxLife;
        const fadeOut = 1 - Math.pow(progress, 1.55);

        const twinkle =
          0.7 + 0.3 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        ctx.globalAlpha = Math.max(0, p.alpha * fadeOut * twinkle);
        ctx.fillStyle = p.color;

        const s =
          p.size * (p.shape === "circle" ? 1 - progress * 0.35 : 1);

        if (p.shape === "spark") {
          drawSpark(ctx, s);
        } else if (p.shape === "diamond") {
          drawDiamond(ctx, s);
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-s * 1.1, -s * 0.32, s * 2.2, s * 0.64);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, s), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    emitAddBurst(x, y, colors) {
      const palette = [...colors, "#C8A97E", "#FAF2EA", "#D8BFA3"];
      const shapes = ["spark", "diamond", "circle", "ribbon"];

      ringsRef.current.push(
        {
          x,
          y,
          radius: 26,
          maxRadius: 165,
          alpha: 0.62,
          color: "#C8A97E",
          lineWidth: 1.5,
        },
        {
          x,
          y: y + 4,
          radius: 14,
          maxRadius: 118,
          alpha: 0.45,
          color: "#FFFFFF",
          lineWidth: 1.2,
        }
      );

      for (let i = 0; i < 42; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const spread = (Math.random() - 0.5) * 0.5;
        const speed = 115 + Math.random() * 290;
        const shape = pick(shapes);

        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 125,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle + spread) * speed * 1.15,
          vy: Math.sin(angle) * speed - 65 - Math.random() * 80,
          size:
            shape === "spark"
              ? 4 + Math.random() * 5.5
              : 2.5 + Math.random() * 4,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8,
          alpha: 0.72 + Math.random() * 0.28,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.85,
          color: pick(palette),
          shape,
          gravity: 220 + Math.random() * 110,
          drag: 0.96,
          twinkleSpeed: 8 + Math.random() * 10,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    },

    emitRemoveLaunch(x, y, colors) {
      const palette = [...colors, "#C8A97E", "#F0E5DB"];

      ringsRef.current.push({
        x,
        y,
        radius: 20,
        maxRadius: 138,
        alpha: 0.5,
        color: colors[0] || "#8E6C67",
        lineWidth: 1.4,
      });

      for (let i = 0; i < 28; i++) {
        const angle = -Math.PI * 0.82 + Math.random() * Math.PI * 0.64;
        const speed = 140 + Math.random() * 230;

        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 95,
          y: y + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 70,
          size: 2.2 + Math.random() * 4.5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 7,
          alpha: 0.65 + Math.random() * 0.3,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.65,
          color: pick(palette),
          shape: pick(["spark", "circle", "diamond"]),
          gravity: 165,
          drag: 0.955,
          twinkleSpeed: 9 + Math.random() * 8,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    },

    emitTrail(x, y, colors, count = 2) {
      const palette = [...colors, "#C8A97E", "#FAF2EA"];

      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 44,
          y: y + (Math.random() - 0.5) * 44,
          vx: (Math.random() - 0.5) * 55 + 22,
          vy: (Math.random() - 0.5) * 45 - 12,
          size: 1.8 + Math.random() * 3.4,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 6,
          alpha: 0.58 + Math.random() * 0.25,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          color: pick(palette),
          shape: pick(["circle", "spark", "diamond"]),
          gravity: 55,
          drag: 0.95,
          twinkleSpeed: 10,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    },

    emitDissolveBurst(x, y, colors) {
      const palette = [...colors, "#C8A97E", "#FFFFFF", "#D8C7BC"];

      ringsRef.current.push({
        x,
        y,
        radius: 10,
        maxRadius: 112,
        alpha: 0.48,
        color: colors[0] || "#C8A97E",
        lineWidth: 1.25,
      });

      for (let i = 0; i < 44; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.random() * 215;

        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 32,
          y: y + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          size: 2.2 + Math.random() * 4.8,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 9,
          alpha: 0.78 + Math.random() * 0.22,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.78,
          color: pick(palette),
          shape: pick(["spark", "diamond", "circle", "ribbon"]),
          gravity: 95,
          drag: 0.945,
          twinkleSpeed: 10 + Math.random() * 8,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    },

    clear() {
      particlesRef.current = [];
      ringsRef.current = [];
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[70] pointer-events-none"
      aria-hidden="true"
    />
  );
});

export default ParticleCanvas;
