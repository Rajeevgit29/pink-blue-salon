"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "./gsap";
import { PILLS, U } from "./data";

// The sentence, with small photo "pills" set inline between the words.
const TOKENS = [
  "Pink", "Blue", "is", "a", "calm", "room", PILLS.room,
  "in", "the", "middle", "of", "Electronic", "City’s", "rush.",
  "We", "listen", "before", "we", "cut,", PILLS.cut,
  "we", "take", "our", "time", "with", "colour,", PILLS.colour,
  "and", "we", "send", "you", "back", "out", "feeling", "like",
  "the", "best", "version", "of", "yourself.",
];

/* Pinned while the words fill in from faint to full ink, one by one. */
export default function Manifesto() {
  const sec = useRef(null);
  const pin = useRef(null);

  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray(".mf-item");
      gsap.set(items, { opacity: 0.12 });
      gsap.set(".mf-pill", { scale: 0.3 });
      gsap.set(".mf-sign", { opacity: 0, y: 16 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec.current,
          start: "top top",
          end: () => "+=" + Math.round(window.innerHeight * 1.8),
          pin: pin.current,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      items.forEach((el, i) => {
        const at = i * 0.5;
        tl.to(el, { opacity: 1, duration: 1, ease: "none" }, at);
        if (el.classList.contains("mf-pill")) {
          tl.to(el, { scale: 1, duration: 1.4, ease: "back.out(2.2)" }, at);
        }
      });
      tl.to(".mf-sign", { opacity: 1, y: 0, duration: 2, ease: "none" }, ">-0.5");
    }, sec);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sec} id="about" className="manifesto">
      <div ref={pin} className="mf-pin">
        <p className="mf-text">
          {TOKENS.map((t, i) =>
            typeof t === "string" ? (
              <span key={i}>
                <span className="mf-item">{t}</span>{" "}
              </span>
            ) : (
              <span key={i}>
                <span className="mf-item mf-pill">
                  <img src={U(t.id, 320, 160)} alt={t.alt} loading="lazy" />
                </span>{" "}
              </span>
            )
          )}
        </p>
        <p className="mf-sign">The Pink Blue team, Electronic City</p>
      </div>
    </section>
  );
}
