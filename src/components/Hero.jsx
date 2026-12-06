import { HERO, NAV } from '../data/content.js';

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">{HERO.eyebrow}</p>
          <h1 id="hero-title" className="hero__title">
            {HERO.titleLine1} <span className="hero__title-line">{HERO.titleLine2}</span>
          </h1>
          <p className="hero__text">{HERO.text}</p>
          <a className="btn btn--wide" href={NAV.registerHref}>
            {HERO.cta}
          </a>
        </div>
        <div className="hero__media">
          <img
            className="hero__image"
            src="/assets/manufacturing.svg"
            width="600"
            height="340"
            alt={HERO.imageAlt}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
