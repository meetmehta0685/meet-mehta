const SCORES = [['Task', '6.5'], ['Coherence', '7.0'], ['Vocabulary', '6.5'], ['Grammar', '6.0']] as const;

export function IeltsPrep() {
  return (
    <span className="ie">
      <span className="ie__essay">Nowadays, many people <del>prefers</del> <ins>prefer</ins> to work from home. <span>It saves the time and cost of travel, and parents can spend more of the day with their children. However, some people feel lonely when they work without a team around them, and managers often find it harder to help.</span></span>
      <span className="ie__margin">{SCORES.map(([name, band]) => <span key={name}><b>{band}</b><small>{name}</small></span>)}</span>
    </span>
  );
}
