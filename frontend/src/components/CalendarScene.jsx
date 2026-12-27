import { dayOf, daysAgo, monthOf, weekdayOf } from '../dates.js';
import { Icon } from './Icon.jsx';

const EXAMPLES = [
  { title: 'Finish the lab report', done: true },
  { title: 'Call the dentist', done: true },
  { title: 'Study for the exam', done: false },
];

// Decoration for the log in page: the calendar turns to today, then a few example tasks get checked off.
export function CalendarScene() {
  return (
    <section className="auth-day" aria-hidden="true">
      <div className="calendar">
        {[0, 1, 2, 3].map((days) => {
          const date = daysAgo(days);
          return (
            <div className="calendar-page" key={days} style={{ '--turn': 3 - days }}>
              <span className="calendar-month">{monthOf(date)}</span>
              <span className="calendar-day">{dayOf(date)}</span>
              <span className="calendar-weekday">{weekdayOf(date)}</span>
            </div>
          );
        })}
      </div>
      <ul className="examples">
        {EXAMPLES.map(({ title, done }, index) => (
          <li key={title} data-done={done} style={{ '--index': index }}>
            <span className="example-check"><Icon name="check" /></span>
            {title}
          </li>
        ))}
      </ul>
    </section>
  );
}
