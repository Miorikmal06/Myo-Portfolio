"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";
import { gallery, galleryLabel } from "@/data/content";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Pinned photo stack: while the section is pinned, each scroll step slides the
 * next photo up over the last one, which shrinks and dims behind it.
 */
export default function StackGallery() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const frames = gsap.utils.toArray<HTMLElement>(".stack__frame");
        if (frames.length < 2) return;
        gsap.set(frames.slice(1), { yPercent: 115 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".stack__pin",
            start: "top top",
            end: () => `+=${window.innerHeight * (frames.length - 1) * 0.9}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const i = Math.min(frames.length, Math.round(self.progress * (frames.length - 1)) + 1);
              if (counter.current) counter.current.textContent = pad(i);
            },
          },
        });

        frames.slice(1).forEach((frame, k) => {
          const prev = frames[k];
          tl.to(frame, { yPercent: 0, duration: 1 }, k)
            // the photo on top keeps its colour; the ones it covers fade to grey and dim
            .to(prev, { scale: 0.88, yPercent: -4, filter: "brightness(0.45) grayscale(1)", duration: 1 }, k);
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  if (gallery.length === 0) return null;

  return (
    <section className="stack" ref={root} aria-label={galleryLabel.replace(/[()]/g, "")}>
      <div className="stack__pin">
        <div className="stack__head">
          <h2 className="intro__label">{galleryLabel}</h2>
          <p className="stack__count" aria-hidden="true">
            <span ref={counter}>01</span> / {pad(gallery.length)}
          </p>
        </div>
        <div className="stack__frames">
          {gallery.map((g, i) => (
            <figure className="stack__frame" key={g.src} style={{ zIndex: i + 1 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.alt} loading="lazy" />
              <figcaption>{g.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
