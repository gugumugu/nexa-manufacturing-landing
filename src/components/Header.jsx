import { BRAND, NAV } from '../data/content.js';

export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <img className="brand__logo" src="/assets/logo.svg" width="36" height="36" alt="" />
          <div className="brand__text">
            <span className="brand__name">{BRAND.name}</span>
            <span className="brand__tagline">{BRAND.tagline}</span>
          </div>
        </div>
        <nav className="main-nav" aria-label="Main">
          <a className="nav-link" href={NAV.capabilitiesHref}>
            {NAV.capabilitiesLabel}
          </a>
          <a className="btn btn--header" href={NAV.registerHref}>
            <span>
              Register<span className="btn__extra"> interest</span>
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}
