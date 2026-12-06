export default function CapabilityCard({ number, title, description }) {
  return (
    <li className="card">
      <p className="card__number">{number}</p>
      <h3 className="card__title">{title}</h3>
      <p className="card__text">{description}</p>
    </li>
  );
}
