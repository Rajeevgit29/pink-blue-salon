"use client";

import { useEffect, useRef } from "react";

/*
  A dot and a trailing ring. The ring grows over links and turns into a
  labelled disc over anything with data-cursor="…". Fine pointers only.
*/
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let raf;

    const move = (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.current.style.transform = `translate3d(${mx}px,${my}px,0)`;
    };
    const over = (e) => {
      const t = e.target.closest && e.target.closest("[data-cursor], a, button");
      const r = ring.current;
      if (!t) {
        r.classList.remove("is-hover", "is-label");
        return;
      }
      const text = t.getAttribute("data-cursor");
      if (text) {
        label.current.textContent = text;
        r.classList.add("is-label");
        r.classList.remove("is-hover");
      } else {
        r.classList.add("is-hover");
        r.classList.remove("is-label");
      }
    };
    const hide = () => html.classList.add("cursor-out");
    const show = () => html.classList.remove("cursor-out");
    const loop = () => {
      rx += (mx - rx) * 0.17;
      ry += (my - ry) * 0.17;
      ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("mouseleave", hide);
    document.documentElement.addEventListener("mouseenter", show);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("mouseleave", hide);
      document.documentElement.removeEventListener("mouseenter", show);
      html.classList.remove("has-cursor", "cursor-out");
    };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true">
        <span ref={label} className="cursor-label" />
      </div>
    </>
  );
}
