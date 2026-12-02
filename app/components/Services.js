"use client";

import { useEffect, useRef } from "react";
import { gsap } from "./gsap";
import { SERVICES, CONTACT, U } from "./data";
import { onNav } from "./scroll";
import Magnetic from "./Magnetic";

/*
  Desktop: the section pins and the services travel sideways as you scroll,
  each photo drifting inside its frame. Phones: a vertical list where each
  photo opens from a narrow window as it scrolls into view.
*/
export default function Services() {
  const sec = useRef(null);
  const pin = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const tween = gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec.current,
          start: "top top",
          end: () => "+=" + distance(),
          pin: pin.current,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      gsap.utils.toArray(".svc-zoom img", sec.current).forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: img.closest(".svc-card"),
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );
      });
    });

    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray(".svc-media", sec.current).forEach((m) => {
        gsap.fromTo(
          m,
          { clipPath: "inset(16% 10% 16% 10%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: m, start: "top 95%", end: "top 45%", scrub: true },
          }
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sec} id="services" className="services">
      <div ref={pin} className="svc-pin">
        <div ref={track} className="svc-track">
          <div className="svc-intro">
            <h2 className="svc-title">Services</h2>
            <p>
              Six things, done properly. Ask for the full menu and prices at the
              studio, or call before you visit.
            </p>
            <div className="svc-progress" aria-hidden="true">
              <i ref={bar} />
            </div>
          </div>

          {SERVICES.map((s) => (
            <article key={s.name} className="svc-card">
              <a href="#booking" className="svc-link" data-cursor="Book" onClick={onNav("#booking")}>
                <div className="svc-media">
                  <div className="svc-zoom">
                    <img src={U(s.id, 1000)} alt={s.alt} loading="lazy" />
                  </div>
                </div>
                <div className="svc-body">
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                </div>
              </a>
            </article>
          ))}

          <div className="svc-end">
            <p className="svc-end-title">Not sure what you need?</p>
            <p>Tell us what you have in mind and a stylist will suggest the right service.</p>
            <Magnetic>
              <a href={`tel:${CONTACT.tel}`} className="pill pill-ink" data-cursor="Call">
                Call {CONTACT.phone}
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
