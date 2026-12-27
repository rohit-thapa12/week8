import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../App.jsx';
import { ProgressRing } from '../components/ProgressRing.jsx';
import { TaskCard } from '../components/TaskCard.jsx';
import { TaskForm } from '../components/TaskForm.jsx';
import { TaskSkeletons } from '../components/TaskSkeletons.jsx';
import { dayOf, isOverdue, monthOf, today, weekdayOf } from '../dates.js';

const FILTERS = {
  all: { label: 'All', matches: () => true, empty: 'No tasks yet. Add your first one with the form.' },
  open: { label: 'Open', matches: (task) => !task.isCompleted, empty: 'Nothing left to do.' },
  done: { label: 'Done', matches: (task) => task.isCompleted, empty: 'Finished tasks will show up here.' },
};

export function Dashboard() {
  const { user, startSession, notify, dismiss } = useApp();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading, ready or failed
  const [filter, setFilter] = useState('all');
  const heading = useRef(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setTasks(await api('/tasks'));
      setStatus('ready');
    } catch (error) {
      setStatus('failed');
      notify(error.message);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const replace = (updated) =>
    setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));

  async function createTask(values) {
    const created = await api('/tasks', { method: 'POST', body: values });
    setTasks((current) => [created, ...current]);
    if (filter === 'done') setFilter('all');
    notify('Task added', 'success');
  }

  async function updateTask(task, values) {
    replace(await api(`/tasks/${task.id}`, { method: 'PATCH', body: values }));
    notify('Changes saved', 'success');
  }

  // The checkmark reacts at once and goes back if the server does not accept the change.
  async function toggleTask(task) {
    replace({ ...task, isCompleted: !task.isCompleted });
    try {
      replace(await api(`/tasks/${task.id}`, { method: 'PATCH', body: { isCompleted: !task.isCompleted } }));
    } catch (error) {
      replace(task);
      notify(error.message);
    }
  }

  // The card leaves the page only after the server has confirmed the deletion.
  async function deleteTask(task) {
    try {
      await api(`/tasks/${task.id}`, { method: 'DELETE' });
      setTasks((current) => current.filter(({ id }) => id !== task.id));
      heading.current?.focus();
      notify('Task deleted', 'success');
    } catch (error) {
      notify(error.message);
    }
  }

  async function logOut() {
    try {
      await api('/auth/logout', { method: 'POST' });
      dismiss();
      startSession(null);
    } catch (error) {
      notify(error.message);
    }
  }

  const visible = tasks.filter(FILTERS[filter].matches);
  const open = tasks.filter(FILTERS.open.matches).length;
  const overdue = tasks.filter(isOverdue).length;
  const date = today();

  return (
    <>
      <header className="toolbar">
        <p className="brand"><img src="/favicon.svg" alt="" />Daymark</p>
        <p className="toolbar-user">{user.name}</p>
        <button className="button small" onClick={logOut}>Log out</button>
      </header>

      <main className="dashboard">
        <div className="day-heading">
          <ProgressRing done={tasks.length - open} total={tasks.length} />
          <div>
            <h1>{weekdayOf(date)}, {monthOf(date)} {dayOf(date)}</h1>
            <p>{status === 'ready' ? `${open} open${overdue ? `, ${overdue} overdue` : ''}` : '\u00a0'}</p>
          </div>
        </div>

        <section className="composer" aria-labelledby="composer-title">
          <h2 id="composer-title">New task</h2>
          <TaskForm submitLabel="Add task" onSubmit={createTask} />
        </section>

        <section className="tasks" aria-labelledby="tasks-title">
          <div className="tasks-bar">
            <h2 id="tasks-title" ref={heading} tabIndex={-1}>Your tasks</h2>
            <div
              className="segments"
              role="group"
              aria-label="Show tasks"
              style={{ '--selected': Object.keys(FILTERS).indexOf(filter) }}
            >
              {Object.entries(FILTERS).map(([key, { label }]) => (
                <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
              ))}
            </div>
          </div>

          {status === 'loading' && <TaskSkeletons />}

          {status === 'failed' && (
            <div className="empty">
              <p>Your tasks could not be loaded.</p>
              <button className="button" onClick={load}>Try again</button>
            </div>
          )}

          {status === 'ready' && (
            <LayoutGroup>
              <ul className="task-grid">
                <AnimatePresence mode="popLayout">
                  {visible.map((task, index) => (
                    <motion.li
                      key={task.id}
                      layout="position"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
                      transition={{
                        duration: 0.24,
                        ease: [0.23, 1, 0.32, 1],
                        delay: Math.min(index, 8) * 0.03,
                        layout: { type: 'spring', bounce: 0, duration: 0.4 },
                      }}
                    >
                      <TaskCard task={task} onUpdate={updateTask} onToggle={toggleTask} onDelete={deleteTask} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              {visible.length === 0 && <div className="empty"><p>{FILTERS[filter].empty}</p></div>}
            </LayoutGroup>
          )}
        </section>
      </main>
    </>
  );
}
