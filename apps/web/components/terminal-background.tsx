"use client";
import { useEffect, useRef } from "react";

// Must match the hero's CSS grid (bg-[size:40px_40px]) so the effects sit on its lines.
const CELL = 40;
const GREEN = "74, 222, 128";
const DIGITS = "0123456789ABCDEF";
const CHAR_STEP = 16;

interface Trace {
  horizontal: boolean;
  line: number; // pixel position of the grid line it travels along
  pos: number; // head position along that line
  dir: 1 | -1;
  speed: number;
  length: number;
}

interface Stream {
  x: number;
  y: number; // head position
  speed: number;
  chars: string[]; // [0] is the head
}

interface Glow {
  x: number;
  y: number;
  age: number;
  life: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const randomDigit = () => DIGITS[Math.floor(Math.random() * DIGITS.length)];

/**
 * Hacker-terminal ambience for the hero: green pulses running along the grid
 * lines, falling columns of hex digits, and the odd grid box lighting up.
 * Sits behind the content, ignores the mouse, and stays still for visitors
 * who ask for reduced motion.
 */
export function TerminalBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Canvas fonts can't use CSS variables, so resolve the site's mono font first.
    const mono = getComputedStyle(canvas).getPropertyValue("--font-space-mono").trim();
    const font = `12px ${mono ? `${mono}, ` : ""}ui-monospace, monospace`;

    let width = 0;
    let height = 0;
    const traces: Trace[] = [];
    const streams: Stream[] = [];
    const glows: Glow[] = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnTrace() {
      const horizontal = Math.random() < 0.6;
      const span = horizontal ? height : width;
      const along = horizontal ? width : height;
      const lines = Math.max(1, Math.floor(span / CELL));
      const dir = Math.random() < 0.5 ? 1 : -1;
      const length = rand(80, 220);
      traces.push({
        horizontal,
        line: Math.ceil(Math.random() * lines) * CELL,
        dir,
        pos: dir === 1 ? -10 : along + 10,
        speed: rand(140, 320),
        length,
      });
    }

    function spawnStream() {
      const cols = Math.max(1, Math.floor(width / CELL));
      const length = Math.floor(rand(5, 14));
      streams.push({
        x: Math.floor(Math.random() * cols) * CELL + CELL / 2,
        y: -rand(0, 60),
        speed: rand(35, 90),
        chars: Array.from({ length }, randomDigit),
      });
    }

    function spawnGlow() {
      glows.push({
        x: Math.floor(Math.random() * Math.ceil(width / CELL)) * CELL,
        y: Math.floor(Math.random() * Math.ceil(height / CELL)) * CELL,
        age: 0,
        life: rand(1.2, 2.5),
      });
    }

    function drawTrace(t: Trace) {
      const tail = t.pos - t.dir * t.length;
      const [x1, y1, x2, y2] = t.horizontal
        ? [tail, t.line, t.pos, t.line]
        : [t.line, tail, t.line, t.pos];
      const gradient = ctx!.createLinearGradient(x1, y1, x2, y2);
      gradient.addColorStop(0, `rgba(${GREEN}, 0)`);
      gradient.addColorStop(1, `rgba(${GREEN}, 0.7)`);
      ctx!.strokeStyle = gradient;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(x1 + 0.5, y1 + 0.5);
      ctx!.lineTo(x2 + 0.5, y2 + 0.5);
      ctx!.stroke();

      // Soft glowing head.
      const hx = t.horizontal ? t.pos : t.line;
      const hy = t.horizontal ? t.line : t.pos;
      ctx!.fillStyle = `rgba(${GREEN}, 0.15)`;
      ctx!.beginPath();
      ctx!.arc(hx + 0.5, hy + 0.5, 4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = `rgba(${GREEN}, 0.9)`;
      ctx!.fillRect(hx - 0.5, hy - 0.5, 2, 2);
    }

    function drawStream(s: Stream) {
      s.chars.forEach((char, i) => {
        const y = s.y - i * CHAR_STEP;
        if (y < -CHAR_STEP || y > height + CHAR_STEP) return;
        const alpha = i === 0 ? 0.9 : 0.15 + 0.4 * (1 - i / s.chars.length);
        ctx!.fillStyle = i === 0 ? `rgba(200, 255, 215, ${alpha})` : `rgba(${GREEN}, ${alpha})`;
        ctx!.fillText(char, s.x, y);
      });
    }

    let frame = 0;
    let last = performance.now();
    let running = false;

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // Keep density proportional to the hero's size.
      const area = (width * height) / 100_000;
      if (traces.length < Math.max(3, area * 0.9) && Math.random() < dt * 2.5) spawnTrace();
      // On phones the text spans the whole width, so keep the numbers sparse.
      const maxStreams = width < 768 ? 3 : Math.max(6, area * 3);
      if (streams.length < maxStreams && Math.random() < dt * 7) spawnStream();
      if (glows.length < 4 && Math.random() < dt * 1.2) spawnGlow();

      ctx!.clearRect(0, 0, width, height);

      for (let i = glows.length - 1; i >= 0; i--) {
        const g = glows[i];
        g.age += dt;
        if (g.age >= g.life) {
          glows.splice(i, 1);
          continue;
        }
        const alpha = Math.sin((g.age / g.life) * Math.PI) * 0.07;
        ctx!.fillStyle = `rgba(${GREEN}, ${alpha})`;
        ctx!.fillRect(g.x + 1, g.y + 1, CELL - 1, CELL - 1);
      }

      for (let i = traces.length - 1; i >= 0; i--) {
        const t = traces[i];
        t.pos += t.dir * t.speed * dt;
        const along = t.horizontal ? width : height;
        const gone = t.dir === 1 ? t.pos - t.length > along : t.pos + t.length < 0;
        if (gone) traces.splice(i, 1);
        else drawTrace(t);
      }

      ctx!.font = font;
      ctx!.textAlign = "center";
      for (let i = streams.length - 1; i >= 0; i--) {
        const s = streams[i];
        s.y += s.speed * dt;
        if (Math.random() < dt * 6) s.chars[Math.floor(Math.random() * s.chars.length)] = randomDigit();
        if (s.y - s.chars.length * CHAR_STEP > height) streams.splice(i, 1);
        else drawStream(s);
      }

      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    // Only animate while the hero is on screen.
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    visibility.observe(canvas);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full pointer-events-none opacity-60 md:opacity-100"
      style={{
        // Quieter behind the headline on the left, fuller on the right.
        maskImage: "linear-gradient(to right, rgba(0,0,0,0.35), rgba(0,0,0,0.6) 45%, #000 75%)",
        WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,0.35), rgba(0,0,0,0.6) 45%, #000 75%)",
      }}
    />
  );
}
