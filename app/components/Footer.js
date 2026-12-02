"use client";

import { CONTACT, NAV_LINKS } from "./data";
import { onNav } from "./scroll";

/*
  Curtain footer: on wider screens it sits underneath the page and is
  uncovered as the booking section scrolls away.
*/
export default function Footer() {
  return (
    <div id="contact" className="ft-reveal">
      <div className="ft-reveal-inner">
        <footer className="ft">
          <div className="ft-top">
            <div className="ft-col">
              <h4>Visit</h4>
              <p>
                {CONTACT.address1}
                <br />
                {CONTACT.address2}
                <br />
                {CONTACT.city}
              </p>
              <a className="text-link" href={CONTACT.maps} target="_blank" rel="noreferrer">
                Get directions
              </a>
            </div>
            <div className="ft-col">
              <h4>Hours</h4>
              <p>{CONTACT.hours}</p>
              <p className="ft-muted">Walk-ins welcome</p>
            </div>
            <div className="ft-col">
              <h4>Contact</h4>
              <p>
                <a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a>
              </p>
              <p>
                <a href={`https://www.instagram.com/${CONTACT.instagram}/`} target="_blank" rel="noreferrer">
                  Instagram
                </a>
              </p>
            </div>
            <div className="ft-col">
              <h4>Explore</h4>
              {NAV_LINKS.map(([label, target]) => (
                <p key={label}>
                  <a href={target === "home" ? "#home" : target} onClick={onNav(target)}>
                    {label}
                  </a>
                </p>
              ))}
            </div>
          </div>

          <div className="ft-word" aria-hidden="true">
            <span className="logo-pink">Pink</span>
            <span className="logo-blue">Blue</span>
          </div>

          <div className="ft-bottom">
            <span>© 2026 Pink Blue Salon</span>
            <span>Unisex hair and beauty, Bengaluru</span>
            <a href="#home" className="text-link" onClick={onNav("home")}>
              Back to top
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
