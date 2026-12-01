"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

const VIEW_W = 600; // car drawing width in SVG units
const TYRE_R = 38; // tyre radius in SVG units

function Wheel({ cx }: { cx: number }) {
  return (
    <g className="car__wheel">
      <circle cx={cx} cy={154} r={TYRE_R} className="car__tyre" />
      <circle cx={cx} cy={154} r={26} className="car__rim" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line
          key={a}
          x1={cx}
          y1={154}
          x2={cx + 24 * Math.cos((a * Math.PI) / 180)}
          y2={154 + 24 * Math.sin((a * Math.PI) / 180)}
          className="car__spoke"
        />
      ))}
      <circle cx={cx} cy={154} r={5} className="car__hub" />
    </g>
  );
}

/**
 * A line-art sports coupe (GR86-inspired, drawn from scratch, no badges) drives
 * across the screen as you scroll. Wheels turn by the distance travelled, so
 * scrolling back reverses them too.
 */
export default function Drive() {
  const root = useRef<HTMLElement>(null);
  const car = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = car.current!;
        const from = () => -el.offsetWidth * 1.05;
        const to = () => window.innerWidth * 1.05;
        // one full turn per tyre circumference travelled
        const turns = () => {
          const tyrePx = (el.offsetWidth * TYRE_R) / VIEW_W;
          return ((to() - from()) / (2 * Math.PI * tyrePx)) * 360;
        };

        // spin each wheel around its own centre (GSAP measures the SVG bbox)
        gsap.set(".car__wheel", { transformOrigin: "50% 50%" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".drive__pin",
            start: "top top",
            end: () => `+=${window.innerHeight * 1.8}`,
            pin: true,
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(el, { x: from }, { x: to }, 0)
          .fromTo(".car__wheel", { rotation: 0 }, { rotation: turns }, 0)
          .fromTo(".drive__bigtext", { xPercent: 8 }, { xPercent: -28 }, 0);

        // a little suspension bounce while it rolls
        gsap.to(".car__body", { y: -2.5, duration: 0.22, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="drive theme-light" ref={root} aria-label="A sports car driving past">
      <div className="drive__pin">
        <p className="drive__bigtext" aria-hidden="true">
          Next stop: selected work
        </p>

        <div className="drive__road" aria-hidden="true" />

        <div className="car" ref={car} aria-hidden="true">
          <svg viewBox="0 0 600 200" className="car__svg">
            {/* speed lines trail behind the car */}
            <g className="car__speed">
              <line x1="-120" y1="96" x2="10" y2="96" />
              <line x1="-170" y1="122" x2="-10" y2="122" />
              <line x1="-90" y1="142" x2="20" y2="142" />
            </g>
            <ellipse cx="314" cy="194" rx="300" ry="7" className="car__shadow" />
            <g className="car__body">
              {/* body: ducktail rear, low fastback roof, long hood */}
              <path
                className="car__shell"
                d="M44 150 L40 124 Q40 110 54 106 L70 104 L34 100 L38 108 Q60 106 100 102 Q118 98 128 90 C170 72 214 60 258 58 L314 58 C338 60 364 74 392 90 L474 100 C522 106 558 112 576 118 Q594 124 592 138 L588 148 Q586 154 574 154 L520 154 A44 44 0 0 0 432 154 L196 154 A44 44 0 0 0 108 154 L54 154 Q46 154 44 150 Z"
              />
              {/* side glass with the B-pillar */}
              <path className="car__glass" d="M148 96 C186 78 222 68 258 66 L312 66 C330 68 350 78 368 90 L368 94 L158 98 Z" />
              <path className="car__line" d="M286 66 L290 96" />
              {/* door, sill and character line */}
              <path className="car__line" d="M296 98 L298 146 M200 146 L430 146 M122 114 C220 106 360 104 560 116" />
              {/* mirror, headlight, taillight */}
              <path className="car__detail" d="M374 92 l16 -7 l5 9 z" />
              <path className="car__lamp" d="M556 116 L588 126" />
              <path className="car__lamp" d="M42 118 L66 113" />
              <text x="190" y="136" className="car__badge">MYO</text>
            </g>
            <Wheel cx={152} />
            <Wheel cx={476} />
          </svg>
        </div>
      </div>
    </section>
  );
}
