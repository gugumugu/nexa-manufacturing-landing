import { FOOTER_TEXT } from '../data/content.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="site-footer__text">{FOOTER_TEXT}</p>
      </div>
    </footer>
  );
}
