"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_LINKS, CONTACT } from "./data";
import { onNav } from "./scroll";

/*
  Hidden during the scissors intro. Afterwards it hides while you scroll down
  and returns when you scroll up. Blends with "difference" so it stays legible
  over ivory, pastel and photography alike.
*/
export default function Nav({ visible }) {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const l = window.__lenis;
    if (!l) return;
    open ? l.stop() : l.start();
  }, [open]);

  const shown = visible && !hidden;
  const close = () => setOpen(false);

  return (
    <>
      <header className={`nav ${shown ? "is-shown" : ""}`}>
        <a href="#home" className="nav-logo" onClick={onNav("home")}>
          Pink Blue
        </a>
        <nav className="nav-links" aria-label="Primary">
          {NAV_LINKS.map(([label, target]) => (
            <a key={label} href={target === "home" ? "#home" : target} onClick={onNav(target)}>
              {label}
            </a>
          ))}
        </nav>
        <a href="#booking" className="nav-book" onClick={onNav("#booking")}>
          Book now
        </a>
        <button type="button" className="nav-menu" onClick={() => setOpen(true)} aria-expanded={open}>
          Menu
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="menu-top">
              <span className="nav-logo">Pink Blue</span>
              <button type="button" className="menu-close" onClick={close}>
                Close
              </button>
            </div>
            <nav className="menu-links" aria-label="Menu">
              {NAV_LINKS.map(([label, target], i) => (
                <motion.a
                  key={label}
                  href={target === "home" ? "#home" : target}
                  onClick={onNav(target, close)}
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  {label}
                </motion.a>
              ))}
            </nav>
            <div className="menu-foot">
              <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a>
              <span>{CONTACT.hours}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
