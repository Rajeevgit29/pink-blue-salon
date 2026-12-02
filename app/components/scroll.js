"use client";

/*
  Scroll to a section through Lenis when it is running.
  "home" means the hero: the end of the pinned scissors intro, so the
  visitor lands on the finished homepage instead of replaying the cut.
*/
export function scrollToTarget(target) {
  if (typeof window === "undefined") return;
  let dest = target;
  if (target === "home") {
    const st = window.__introST;
    dest = st ? st.end : 0;
  } else if (typeof target === "string") {
    dest = document.querySelector(target);
    if (!dest) return;
  }
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(dest, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else if (typeof dest === "number") {
    window.scrollTo({ top: dest, behavior: "smooth" });
  } else {
    dest.scrollIntoView({ behavior: "smooth" });
  }
}

export const onNav = (target, after) => (e) => {
  e.preventDefault();
  after && after();
  scrollToTarget(target);
};
