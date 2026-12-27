import { dayOf, monthOf } from '../dates.js';

// A small calendar page. The date is also written as text nearby, so screen readers skip the tile.
export function DateTile({ date, overdue = false }) {
  return (
    <div className="date-tile" data-overdue={overdue} data-empty={!date} aria-hidden="true">
      <span className="date-tile-month">{date ? monthOf(date) : 'Any'}</span>
      <span className="date-tile-day">{date ? dayOf(date) : '–'}</span>
    </div>
  );
}
