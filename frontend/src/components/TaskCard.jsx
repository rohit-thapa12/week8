import { motion } from 'motion/react';
import { useRef, useState } from 'react';
import { dueLabel, isOverdue } from '../dates.js';
import { DateTile } from './DateTile.jsx';
import { Icon } from './Icon.jsx';
import { TaskForm } from './TaskForm.jsx';

// With the layout prop, the other cards slide when this one grows or shrinks.
const SLIDE = { type: 'spring', bounce: 0, duration: 0.4 };

export function TaskCard({ task, onUpdate, onToggle, onDelete }) {
  const [mode, setMode] = useState('view'); // view, edit or confirm
  const [busy, setBusy] = useState(false);
  const lastMode = useRef('view'); // returns the keyboard to the button that was used

  function changeMode(next) {
    lastMode.current = mode;
    setMode(next);
  }

  async function run(action) {
    if (busy) return;
    setBusy(true);
    await action();
    setBusy(false);
  }

  if (mode === 'edit') {
    return (
      <motion.article layout="position" transition={SLIDE} className="card" aria-label={`Editing ${task.title}`}>
        <TaskForm
          task={task}
          submitLabel="Save changes"
          onCancel={() => changeMode('view')}
          onSubmit={async (values) => {
            await onUpdate(task, values);
            changeMode('view');
          }}
        />
      </motion.article>
    );
  }

  const overdue = isOverdue(task);

  return (
    <motion.article layout="position" transition={SLIDE} className="card" data-completed={task.isCompleted} aria-busy={busy}>
      <div className="card-top">
        <DateTile date={task.dueDate && new Date(task.dueDate)} overdue={overdue} />
        <button
          className="checkbox"
          role="checkbox"
          aria-checked={task.isCompleted}
          aria-label={`Completed: ${task.title}`}
          onClick={() => run(() => onToggle(task))}
        >
          <span><Icon name="check" /></span>
        </button>
      </div>

      <h3>{task.title}</h3>
      {task.description && <p className="card-description">{task.description}</p>}

      <div className="card-footer" key={mode}>
        {mode === 'confirm' ? (
          <>
            <p>Delete this task?</p>
            <button className="button small" autoFocus onClick={() => changeMode('view')}>Keep</button>
            <button className="button small danger" onClick={() => run(() => onDelete(task))}>
              {busy ? 'Deleting…' : 'Delete'}
            </button>
          </>
        ) : (
          <>
            <p className={overdue ? 'overdue' : undefined}>{dueLabel(task)}</p>
            <button
              className="icon-button"
              aria-label={`Edit ${task.title}`}
              autoFocus={lastMode.current === 'edit'}
              onClick={() => changeMode('edit')}
            >
              <Icon name="edit" />
            </button>
            <button
              className="icon-button"
              aria-label={`Delete ${task.title}`}
              autoFocus={lastMode.current === 'confirm'}
              onClick={() => changeMode('confirm')}
            >
              <Icon name="trash" />
            </button>
          </>
        )}
      </div>
    </motion.article>
  );
}
