"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "./gsap";
import { CONTACT } from "./data";
import Magnetic from "./Magnetic";

/*
  Pastel pink-and-blue booking scene. The headline rises out of its masks,
  and the round "Book now" button is magnetic with a badge ring that turns
  as you scroll.
*/
export default function Booking() {
  const sec = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".bk-line",
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: ".bk-title", start: "top 80%", once: true },
        }
      );
      gsap.to(ring.current, {
        rotate: 240,
        ease: "none",
        scrollTrigger: { trigger: sec.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, sec);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sec} id="booking" className="booking">
      <div className="bk-blob b1" aria-hidden="true" />
      <div className="bk-blob b2" aria-hidden="true" />

      <h2 className="bk-title">
        <span className="mask">
          <span className="mask-inner bk-line">Your next look</span>
        </span>
        <span className="mask mask-indent">
          <span className="mask-inner bk-line">starts here.</span>
        </span>
      </h2>

      <div className="bk-row">
        <Magnetic strength={0.4} className="bk-orb-wrap">
          <a href={`tel:${CONTACT.tel}`} className="bk-orb" data-cursor="Call" aria-label="Book your appointment by phone">
            <span className="bk-ring-spin" aria-hidden="true">
              <svg ref={ring} className="bk-ring" viewBox="0 0 200 200">
                <defs>
                  <path id="bk-circle" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
                </defs>
                <text>
                  <textPath href="#bk-circle" textLength="500" lengthAdjust="spacing">
                    Book your appointment ✦ Pink Blue Salon ✦
                  </textPath>
                </text>
              </svg>
            </span>
            <span className="bk-orb-core">
              Book
              <br />
              now
            </span>
          </a>
        </Magnetic>

        <div className="bk-side">
          <p className="bk-lede">
            Walk in or reserve your chair. Weekends fill up fast, so call ahead and
            we will hold a time for you.
          </p>
          <a href={`tel:${CONTACT.tel}`} className="pill pill-ink bk-cta">
            Book your appointment
          </a>
          <div className="bk-info">
            <div>
              <h4>Call</h4>
              <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a>
            </div>
            <div>
              <h4>Visit</h4>
              <p>
                {CONTACT.address1}
                <br />
                {CONTACT.address2}
              </p>
              <a className="text-link" href={CONTACT.maps} target="_blank" rel="noreferrer">
                Get directions
              </a>
            </div>
            <div>
              <h4>Hours</h4>
              <p>{CONTACT.hours}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
