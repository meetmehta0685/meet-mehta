/* Three nearest NGOs, drawn at their true distances from the pickup: 75 units to the kilometre. */
export function FoodRescue() {
  return (
    <svg className="fr" viewBox="0 0 400 300">
      <g className="fr__rings">{[93, 157.5, 274].map((r) => <circle key={r} cx="70" cy="222" r={r} />)}</g>
      <path className="fr__line" d="M70 222 82 129.800" />
      <path className="fr__line" d="M70 222 292 61.500" />
      <path className="fr__line" d="M70 222 222 180.800" />
      <path className="fr__line fr__line--yes" d="M70 222 222 180.800" pathLength={1} />
      <circle className="fr__ngo" cx="82" cy="129.800" r="8" />
      <circle className="fr__ngo" cx="292" cy="61.500" r="8" />
      <circle className="fr__ngo" cx="222" cy="180.800" r="8" />
      <circle className="fr__ngo fr__ngo--yes" cx="222" cy="180.800" r="11" />
      <path className="fr__pin" d="M70 224c-14-17-22-27-22-38a22 22 0 0 1 44 0c0 11-8 21-22 38Z" />
      <circle className="fr__hole" cx="70" cy="186" r="8" />
      <g className="fr__km"><text x="98" y="113">1.24 km</text><text x="308" y="58">3.65 km</text><text x="242" y="182">2.10 km</text></g>
      <g className="fr__say"><text x="98" y="130">NGO asked</text><text x="308" y="75">NGO asked</text><text className="fr__yes" x="242" y="200">NGO accepted</text><text x="70" y="248" textAnchor="middle">Pickup</text></g>
    </svg>
  );
}
