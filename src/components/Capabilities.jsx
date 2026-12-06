import CapabilityCard from './CapabilityCard.jsx';
import { CAPABILITIES, CAPABILITIES_HEADING } from '../data/content.js';

export default function Capabilities() {
  return (
    <section id="capabilities" className="capabilities" aria-labelledby="capabilities-title">
      <div className="container">
        <h2 id="capabilities-title" className="section-title">
          {CAPABILITIES_HEADING}
        </h2>
        <ul className="cards">
          {CAPABILITIES.map((item) => (
            <CapabilityCard key={item.number} {...item} />
          ))}
        </ul>
      </div>
    </section>
  );
}
