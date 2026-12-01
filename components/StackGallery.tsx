"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";
import { gallery, galleryLabel } from "@/data/content";

const COLUMNS = 4; // desktop; CSS hides the extra ones on smaller screens
const PER_COLUMN = 8; // photos repeat so every column stays taller than the screen, even on tall phones

/**
 * Full-screen wall of photos. While the section is pinned, odd columns drift up
 * and even columns drift down, so neighbours slide past each other.
 */
export default function StackGallery() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".wall",
            start: "top top",
            end: () => `+=${window.innerHeight * 1.4}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".wall__col").forEach((col, i) => {
          // up-columns start high and rise; down-columns start low and sink
          const up = i % 2 === 0;
          tl.fromTo(col, { yPercent: up ? 0 : -38 }, { yPercent: up ? -38 : 0 }, 0);
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  if (gallery.length === 0) return null;

  // Offset each column by one photo. Down-columns start shifted up by about
  // three photos, so with offsets 0,1,2,3 the photos side by side never match,
  // at the start or the end of the movement.
  const columns = Array.from({ length: COLUMNS }, (_, c) =>
    Array.from({ length: PER_COLUMN }, (_, k) => gallery[(c + k) % gallery.length])
  );

  return (
    <section ref={root} aria-label={galleryLabel.replace(/[()]/g, "")}>
      <div className="wall">
        <div className="wall__grid">
          {columns.map((col, c) => (
            <div className={`wall__col wall__col--${c + 1}`} key={c}>
              {col.map((g, k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={k}
                  src={g.src}
                  // only the first copy of each photo is announced; repeats are decoration
                  alt={c === 0 && k < gallery.length ? g.alt : ""}
                  aria-hidden={!(c === 0 && k < gallery.length)}
                  loading="lazy"
                  className="wall__img"
                />
              ))}
            </div>
          ))}
        </div>
        <h2 className="wall__label">{galleryLabel}</h2>
      </div>
    </section>
  );
}
