"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReduced } from "./gsap";

/*
  Counts to 100 while fonts and the 3D shears load, then lifts away.
  It waits for the scene (with a 7s safety net) and shows for at least 1.5s.
*/
export default function Preloader({ canFinish, onDone }) {
  const root = useRef(null);
  const [count, setCount] = useState(0);
  const canFinishRef = useRef(canFinish);
  canFinishRef.current = canFinish;

  useEffect(() => {
    if (prefersReduced()) {
      onDone();
      return;
    }
    const s = { v: 0 };
    let fontsReady = !document.fonts;
    document.fonts?.ready.then(() => (fontsReady = true));
    const t0 = performance.now();
    const counting = gsap.to(s, {
      v: 88,
      duration: 1.5,
      ease: "power2.out",
      onUpdate: () => setCount(Math.round(s.v)),
    });

    let raf;
    let finished = false;
    const finish = () => {
      finished = true;
      counting.kill();
      gsap.to(s, {
        v: 100,
        duration: 0.5,
        ease: "power1.inOut",
        onUpdate: () => setCount(Math.round(s.v)),
        onComplete: () => {
          gsap.to(root.current, {
            yPercent: -100,
            duration: 1.1,
            ease: "expo.inOut",
            delay: 0.12,
            onStart: () => onDone(),
            onComplete: () => {
              if (root.current) root.current.style.display = "none";
            },
          });
        },
      });
    };
    const check = () => {
      const elapsed = performance.now() - t0;
      const ready = (canFinishRef.current && fontsReady) || elapsed > 7000;
      if (ready && elapsed > 1500 && !finished) return finish();
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);

    return () => {
      cancelAnimationFrame(raf);
      counting.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <div className="pre-center">
        <div className="pre-mark">
          <span className="logo-pink">Pink</span>
          <span className="logo-blue">Blue</span>
        </div>
        <div className="pre-sub">Unisex Salon</div>
      </div>
      <div className="pre-note">Hair, grooming and beauty, Electronic City</div>
      <div className="pre-count">{String(count).padStart(3, "0")}</div>
      <div className="pre-bar">
        <i style={{ transform: `scaleX(${count / 100})` }} />
      </div>
    </div>
  );
}
