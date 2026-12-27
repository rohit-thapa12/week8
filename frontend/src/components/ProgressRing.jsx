import { Icon } from './Icon.jsx';

// Fills as tasks are completed. The text beside it says the same, so screen readers skip the ring.
export function ProgressRing({ done, total }) {
  const share = total ? done / total : 0;
  return (
    <div className="progress" data-started={share > 0} data-complete={share === 1} aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="20" />
        <circle cx="24" cy="24" r="20" pathLength="1" style={{ strokeDashoffset: 1 - share }} />
      </svg>
      <Icon name="check" />
    </div>
  );
}
