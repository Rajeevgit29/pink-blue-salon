"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReduced } from "./gsap";
import { choreography, clamp01, easeInOutCubic, easeOutCubic } from "./three/choreo";
import Magnetic from "./Magnetic";
import { HERO_IMGS, U } from "./data";
import { onNav } from "./scroll";

/*
  The signature opening. The screen is a sheet of ivory paper printed with the
  logo; 3D shears snip across it as you scroll, the paper cracks along the
  cut, the halves part, and the homepage underneath rises into place.
  Everything is driven from one smoothed scroll value.
*/
export default function Intro({ entered, onSceneReady, onIntroDone }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const topRef = useRef(null);
  const botRef = useRef(null);
  const slitRef = useRef(null);
  const hintRef = useRef(null);
  const heroRef = useRef(null);
  const photoRefs = useRef([]);
  const photoImgRefs = useRef([]);
  const metaRef = useRef(null);
  const lineRefs = useRef([]);
  const sceneRef = useRef(null);
  const enteredRef = useRef(false);

  useEffect(() => {
    if (prefersReduced()) {
      onSceneReady?.();
      onIntroDone?.(true);
      return;
    }

    let disposed = false;
    const startEntrance = (sc) => {
      if (sc && enteredRef.current) {
        gsap.to(sc.state, { enter: 1, duration: 2.3, ease: "expo.out", delay: 0.2 });
      }
    };

    import("./three/shearsScene")
      .then(({ createShearsScene }) => {
        if (disposed) return;
        const sc = createShearsScene(canvasRef.current);
        sceneRef.current = sc;
        if (!sc) return onSceneReady?.();
        sc.resize(window.innerWidth, window.innerHeight);
        sc.ready.then(() => {
          if (disposed) return;
          sc.isReady = true;
          sc.update(0, 0);
          startEntrance(sc);
          onSceneReady?.();
        });
      })
      .catch(() => onSceneReady?.());

    const st = ScrollTrigger.create({
      trigger: wrapRef.current,
      start: "top top",
      end: () => "+=" + Math.round(window.innerHeight * 4.6),
      pin: stageRef.current,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    });
    window.__introST = st;

    let done = false;
    const apply = (p) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const c = choreography(p, vw / vh);

      hintRef.current.style.opacity = String(1 - clamp01(p / 0.035));

      // the slit follows the blades
      slitRef.current.style.transform = `translate3d(0,-50%,0) scaleX(${Math.min(c.cutX, 1.04)})`;
      slitRef.current.style.opacity = String(1 - clamp01((p - 0.665) / 0.035));

      // the paper cracks open along the cut, then the halves part
      const crack = easeInOutCubic(clamp01((p - 0.615) / 0.05)) * 9;
      const split = easeInOutCubic(clamp01((p - 0.665) / 0.2));
      const dist = vh * 0.5 + 90;
      const shade = Math.min(1, crack / 9 + split * 2) * 0.32;
      topRef.current.style.transform = `translate3d(0,${-(crack + split * dist)}px,0) rotate(${-split * 1.6}deg)`;
      botRef.current.style.transform = `translate3d(0,${crack + split * dist}px,0) rotate(${split * 1.6}deg)`;
      topRef.current.style.boxShadow = `0 34px 60px -30px rgba(37,33,42,${shade})`;
      botRef.current.style.boxShadow = `0 -34px 60px -30px rgba(37,33,42,${shade})`;

      // the homepage underneath settles and its type rises out of masks
      const hs = easeOutCubic(clamp01((p - 0.64) / 0.3));
      heroRef.current.style.transform = `scale(${1.14 - 0.14 * hs})`;
      lineRefs.current.forEach((el, i) => {
        if (!el) return;
        const k = easeOutCubic(clamp01((p - 0.73 - i * 0.045) / 0.15));
        el.style.transform = `translate3d(0,${(1 - k) * 112}%,0)`;
      });
      photoRefs.current.forEach((frame, i) => {
        const img = photoImgRefs.current[i];
        if (!frame || !img) return;
        const ph = easeOutCubic(clamp01((p - 0.7 - i * 0.05) / 0.22));
        frame.style.clipPath = `inset(${(1 - ph) * 100}% 0 0 0)`;
        img.style.transform = `scale(${1.3 - 0.3 * ph})`;
      });
      const mt = easeOutCubic(clamp01((p - 0.82) / 0.12));
      metaRef.current.style.opacity = String(mt);
      metaRef.current.style.transform = `translate3d(0,${(1 - mt) * 24}px,0)`;

      const isDone = p > 0.94;
      if (isDone !== done) {
        done = isDone;
        onIntroDone?.(isDone);
      }
    };

    let smooth = 0;
    let last = -1;
    let time = 0;
    let cleared = false;
    const tick = (_t, dt) => {
      time += (dt || 16) / 1000;
      const raw = st.progress;
      smooth += (raw - smooth) * 0.16;
      if (Math.abs(raw - smooth) < 0.00005) smooth = raw;
      if (smooth !== last) {
        apply(smooth);
        last = smooth;
      }
      const sc = sceneRef.current;
      if (!sc || !sc.isReady) return;
      if (smooth < 0.72 || sc.state.enter < 1) {
        sc.update(smooth, time);
        cleared = false;
      } else if (!cleared) {
        sc.update(smooth, time); // one last frame with the shears off-stage
        cleared = true;
      }
    };
    gsap.ticker.add(tick);
    apply(0);

    const onResize = () => {
      sceneRef.current?.resize(window.innerWidth, window.innerHeight);
      last = -1;
    };
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      st.kill();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // entrance, once the preloader lifts
  useEffect(() => {
    if (!entered || enteredRef.current) return;
    enteredRef.current = true;
    stageRef.current?.classList.add("is-entered");
    const sc = sceneRef.current;
    if (sc && sc.isReady) gsap.to(sc.state, { enter: 1, duration: 2.3, ease: "expo.out", delay: 0.2 });
  }, [entered]);

  return (
    <section ref={wrapRef} id="top" className="intro" aria-label="Pink Blue Salon">
      <div ref={stageRef} className="intro-stage">
        {/* the homepage, waiting under the paper */}
        <div ref={heroRef} className="hero" id="home">
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">
                <span className="mask">
                  <span className="mask-inner" ref={(el) => (lineRefs.current[0] = el)}>
                    Beauty,
                  </span>
                </span>
                <span className="mask mask-indent">
                  <span className="mask-inner" ref={(el) => (lineRefs.current[1] = el)}>
                    redefined.
                  </span>
                </span>
              </h1>
              <div ref={metaRef} className="hero-meta">
                <p>
                  A calm unisex studio in Electronic City, Bengaluru, for men and women.
                  Sharp cuts, beard grooming, colour and skin care, all done with an
                  unhurried hand.
                </p>
                <div className="hero-actions">
                  <Magnetic>
                    <a href="#booking" className="pill pill-ink" data-cursor="Book" onClick={onNav("#booking")}>
                      Book appointment
                    </a>
                  </Magnetic>
                  <a href="#services" className="text-link" onClick={onNav("#services")}>
                    Explore services
                  </a>
                </div>
              </div>
            </div>
            <figure className="hero-figure">
              <div className="hero-duo">
                {HERO_IMGS.map((img, i) => (
                  <div key={img.id} ref={(el) => (photoRefs.current[i] = el)} className={`hero-photo hero-photo-${i}`}>
                    <img ref={(el) => (photoImgRefs.current[i] = el)} src={U(img.id, 820)} alt={img.alt} />
                  </div>
                ))}
              </div>
              <figcaption>Rated 4.8 across 445 Google reviews</figcaption>
            </figure>
          </div>
        </div>

        {/* the sheet of paper, in two halves */}
        <div ref={topRef} className="paper paper-top">
          <div className="logo">
            <div className="logo-name">
              <span className="logo-pink">Pink</span>
              <span className="logo-blue">Blue</span>
            </div>
            <div className="logo-sub">
              <i />
              <span>Unisex Salon</span>
              <i />
            </div>
          </div>
        </div>
        <div ref={botRef} className="paper paper-bottom">
          <div ref={hintRef} className="scroll-hint">
            <div className="scroll-hint-inner">
              <span>Scroll to explore</span>
              <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                <path d="M1 1l10 10L21 1" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </div>
          </div>
        </div>

        <div ref={slitRef} className="slit" aria-hidden="true" />
        <canvas ref={canvasRef} className="shears-canvas" aria-hidden="true" />
      </div>
    </section>
  );
}
