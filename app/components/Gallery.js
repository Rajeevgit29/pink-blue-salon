"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "./gsap";
import { GALLERY, U } from "./data";

/*
  Zoom parallax. Seven photos sit in a loose constellation; as you scroll each
  one scales at its own rate, the outer ones fly past the edges, and the centre
  photo grows until it fills the screen.
*/
const SCALES = [4, 5, 6, 5, 6, 8, 9];

export default function Gallery() {
  const sec = useRef(null);

  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: sec.current, start: "top top", end: "bottom bottom", scrub: 0.4 },
      });
      gsap.utils.toArray(".zoom-el").forEach((el, i) => {
        tl.to(el, { scale: SCALES[i], duration: 1 }, 0);
      });
      tl.to(".zoom-caption", { opacity: 0, y: -24, duration: 0.12 }, 0);
      tl.fromTo(".zoom-end", { opacity: 0 }, { opacity: 1, duration: 0.14 }, 0.8);
      tl.fromTo(".zoom-end-inner", { yPercent: 105 }, { yPercent: 0, duration: 0.16 }, 0.8);
    }, sec);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sec} id="gallery" className="zoom">
      <div className="zoom-sticky">
        {GALLERY.map((g, i) => (
          <div key={g.id} className={`zoom-el z${i}`}>
            <div className="zoom-img">
              <img src={U(g.id, i === 0 ? 2000 : 900)} alt={g.alt} loading="lazy" />
            </div>
          </div>
        ))}
        <p className="zoom-caption">Looks from the studio</p>
        <div className="zoom-end">
          <p className="zoom-end-mask">
            <span className="zoom-end-inner">Fresh from the chair.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
