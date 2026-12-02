"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReduced } from "./gsap";
import Preloader from "./Preloader";
import Cursor from "./Cursor";
import Nav from "./Nav";
import Intro from "./Intro";
import Manifesto from "./Manifesto";
import Services from "./Services";
import Gallery from "./Gallery";
import Reviews from "./Reviews";
import Booking from "./Booking";
import Footer from "./Footer";

export default function Site() {
  const [sceneReady, setSceneReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const lenisRef = useRef(null);

  // smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (prefersReduced()) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // locked until the preloader lifts

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
      window.__lenis = null;
    };
  }, []);

  const onPreloaderDone = useCallback(() => {
    setEntered(true);
    lenisRef.current?.start();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const onSceneReady = useCallback(() => setSceneReady(true), []);

  return (
    <>
      <Preloader canFinish={sceneReady} onDone={onPreloaderDone} />
      <Cursor />
      <Nav visible={introDone} />
      <main className="site">
        <Intro entered={entered} onSceneReady={onSceneReady} onIntroDone={setIntroDone} />
        <Manifesto />
        <Services />
        <Gallery />
        <Reviews />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
