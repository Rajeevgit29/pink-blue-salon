"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "./gsap";

const ROW_A = ["Haircuts", "Hair styling", "Hair colour", "Hair spa", "Beard grooming", "Beauty"];
const ROW_B = ["Beauty, redefined", "Pink Blue Salon", "For men and women", "Electronic City"];

function Row({ words, star }) {
  return (
    <>
      {[0, 1].map((copy) => (
        <span className="mq-set" key={copy} aria-hidden={copy === 1}>
          {words.map((w, i) => (
            <span key={w} className="mq">
              {w}
              <span className={`mq-star ${(i + star) % 2 ? "is-blue" : ""}`}>✦</span>
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/*
  Two giant marquee rows running in opposite directions. Scrolling speeds them
  up, flips their direction with yours, and leans them into the motion.
*/
export default function Reviews() {
  const sec = useRef(null);
  const r1 = useRef(null);
  const r2 = useRef(null);

  useEffect(() => {
    if (prefersReduced()) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "200px" });
    io.observe(sec.current);

    let x1 = 0;
    let x2 = 0;
    let dir = 1;
    let vel = 0;
    const wrap = (x, w) => {
      if (w <= 0) return 0;
      x %= w;
      return x > 0 ? x - w : x;
    };
    const tick = () => {
      if (!visible) return;
      const l = window.__lenis;
      const v = l ? l.velocity : 0;
      if (l && l.direction) dir = l.direction;
      vel += (Math.abs(v) - vel) * 0.1;
      const speed = 0.55 + Math.min(vel, 80) * 0.14;
      const skew = Math.max(-10, Math.min(10, v * 0.22));
      x1 = wrap(x1 - speed * dir, r1.current.scrollWidth / 2);
      x2 = wrap(x2 + speed * dir, r2.current.scrollWidth / 2);
      r1.current.style.transform = `translate3d(${x1}px,0,0) skewX(${-skew}deg)`;
      r2.current.style.transform = `translate3d(${x2}px,0,0) skewX(${-skew}deg)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  return (
    <section ref={sec} className="reviews" aria-label="Reviews">
      <div className="marquee">
        <div ref={r1} className="marquee-row">
          <Row words={ROW_A} star={0} />
        </div>
      </div>
      <div className="marquee marquee-alt">
        <div ref={r2} className="marquee-row">
          <Row words={ROW_B} star={1} />
        </div>
      </div>

      <div className="review-wrap">
        <div className="review-score">
          <span className="score">4.8</span>
          <span className="score-meta">
            <span className="stars" aria-hidden="true">★★★★★</span>
            <span>Average across 445 Google reviews</span>
          </span>
        </div>
        <figure className="review">
          <blockquote>“Amazing work and behaviour, price is also reasonable.”</blockquote>
          <figcaption>Google review of the Electronic City studio</figcaption>
        </figure>
        <figure className="review review-sm">
          <blockquote>“I visited the Electronic City branch for haircut and styling, shave, and facial.”</blockquote>
          <figcaption>Google review</figcaption>
        </figure>
      </div>
    </section>
  );
}
