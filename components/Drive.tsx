"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

/**
 * Drive-by: the GR86 photo (cut out, facing front-left) rolls in from the right
 * and leaves on the left as you scroll, growing slightly as it passes, with
 * speed lines trailing behind it. Scrolling back reverses it.
 */
export default function Drive() {
  const root = useRef<HTMLElement>(null);
  const car = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = car.current!;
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
        tl.fromTo(
          el,
          { x: () => window.innerWidth * 1.02, scale: 0.82 },
          { x: () => -el.offsetWidth * 1.1, scale: 1.08 },
          0
        ).fromTo(".drive__bigtext", { xPercent: -28 }, { xPercent: 8 }, 0);

        // engine-idle shake so the photo feels alive while it moves
        gsap.to(".car__photo", { y: -2, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="drive theme-light" ref={root} aria-label="A Toyota GR86 driving past">
      <div className="drive__pin">
        <p className="drive__bigtext" aria-hidden="true">
          Next stop: selected work
        </p>

        <div className="drive__road" aria-hidden="true" />

        <div className="car" ref={car}>
          <span className="car__speed" aria-hidden="true">
            <i /><i /><i />
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="car__photo" src="/car.webp" alt="Grey Toyota GR86 with black wheels" width={736} height={390} />
        </div>
      </div>
    </section>
  );
}
