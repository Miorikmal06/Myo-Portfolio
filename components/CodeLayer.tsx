"use client";

import { useEffect, useRef } from "react";

// Lines from the kind of code behind the projects on this page.
const LINES = [
  "const plate = await detect(frame);",
  "if (residents.has(plate)) gate.open();",
  "def recognise(face): return model.match(face)",
  "telegram.send(f\"Unregistered plate: {plate}\")",
  "for (const row of rows) score += weight[row.role];",
  "SELECT nama, COUNT(*) FROM jawatan GROUP BY nama;",
  "<section class=\"hero\">Mior Ikmal</section>",
  "gsap.to(\".name\", { xPercent: -50, repeat: -1 });",
  "fetch(\"/api/bookings\").then((r) => r.json());",
  "df = pd.read_csv(\"guru.csv\").groupby(\"nama\")",
  "<button onClick={book}>Book now</button>",
  "npm run build && git push origin main",
  "const wa = `https://wa.me/60${phone}?text=${msg}`;",
  "camera.capture().then(yolo.predict);",
];

const RADIUS = 150; // px, size of the reveal around the pointer
const LINE_H = 15;

/**
 * X-ray layer over the portrait: wherever the pointer moves across the person,
 * scrolling code shows through inside a soft circle, clipped to the silhouette
 * in /me-mask.png. Touch shows it briefly where you tap.
 */
export default function CodeLayer({ maskSrc }: { maskSrc: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const host = cv?.parentElement;
    if (!cv || !host) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mask = new Image();
    mask.src = maskSrc;

    // read the mask's pixels once so we can tell if the pointer is over the person
    let maskData: ImageData | null = null;
    mask.onload = () => {
      const off = document.createElement("canvas");
      off.width = mask.naturalWidth;
      off.height = mask.naturalHeight;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(mask, 0, 0);
      maskData = octx.getImageData(0, 0, off.width, off.height);
    };
    const onPerson = (x: number, y: number, w: number, h: number) => {
      if (!maskData) return true;
      const mx = Math.floor((x / w) * maskData.width);
      const my = Math.floor((y / h) * maskData.height);
      if (mx < 0 || my < 0 || mx >= maskData.width || my >= maskData.height) return false;
      return maskData.data[(my * maskData.width + mx) * 4 + 3] > 60;
    };

    let dpr = 1;
    let W = 0;
    let H = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = host.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let want = 0; // 1 while the pointer is over the person
    let level = 0; // eased visibility
    let touchUntil = 0;
    let raf = 0;
    let started = false;
    const t0 = performance.now();

    const draw = (now: number) => {
      raf = 0;
      if (now < touchUntil) want = 1;
      else if (touchUntil && now >= touchUntil) {
        touchUntil = 0;
        want = 0;
      }
      level += (want - level) * 0.12;
      pos.x += (target.x - pos.x) * 0.22;
      pos.y += (target.y - pos.y) * 0.22;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (level > 0.01) {
        const { x, y } = pos;
        const t = reduce ? 0 : (now - t0) / 1000;
        ctx.save();
        ctx.globalAlpha = level;

        // dark glass behind the code
        ctx.fillStyle = "rgba(8, 8, 8, 0.86)";
        ctx.beginPath();
        ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
        ctx.fill();

        // scrolling lines
        ctx.font = "500 11px ui-monospace, 'Geist Mono', monospace";
        ctx.textBaseline = "middle";
        const scroll = t * 22;
        const first = Math.floor((y - RADIUS + scroll) / LINE_H);
        const last = Math.ceil((y + RADIUS + scroll) / LINE_H);
        for (let i = first; i <= last; i++) {
          const ly = i * LINE_H - scroll;
          const text = LINES[((i % LINES.length) + LINES.length) % LINES.length];
          const drift = ((i * 37) % 60) - 30 + Math.sin(t * 0.8 + i) * 6;
          const dy = Math.abs(ly - y) / RADIUS;
          ctx.fillStyle = `rgba(242, 242, 240, ${Math.max(0, 0.95 - dy * 0.55)})`;
          ctx.fillText(text, x - RADIUS + drift, ly);
        }
        // blinking caret on the line under the pointer
        if (Math.floor(t * 2) % 2 === 0 || reduce) {
          ctx.fillStyle = "#f2f2f0";
          ctx.fillRect(x + 4, y - 7, 7, 14);
        }

        // soft circular edge
        ctx.globalCompositeOperation = "destination-in";
        const g = ctx.createRadialGradient(x, y, RADIUS * 0.45, x, y, RADIUS);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - RADIUS, y - RADIUS, RADIUS * 2, RADIUS * 2);

        // only inside the person's silhouette
        if (mask.complete && mask.naturalWidth) ctx.drawImage(mask, 0, 0, W, H);
        ctx.restore();
      }

      if (level > 0.01 || want > 0) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const local = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      target.x = p.x;
      target.y = p.y;
      if (!started) {
        pos.x = p.x;
        pos.y = p.y;
        started = true;
      }
      if (e.pointerType === "mouse") want = onPerson(p.x, p.y, W, H) ? 1 : 0;
      kick();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") want = 0;
      kick();
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const p = local(e);
      target.x = pos.x = p.x;
      target.y = pos.y = p.y;
      started = true;
      if (onPerson(p.x, p.y, W, H)) touchUntil = performance.now() + 1800;
      kick();
    };

    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", down);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
    };
  }, [maskSrc]);

  return <canvas className="portrait__code" ref={canvas} aria-hidden="true" />;
}
