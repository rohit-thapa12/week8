import { useState } from 'react';
import { useApp } from '../App.jsx';
import { Field, focusFirstError } from './Field.jsx';

const TITLE_LIMIT = 100;

// Used for new tasks and, inside a card, for editing an existing one.
export function TaskForm({ task, submitLabel, onSubmit, onCancel }) {
  const { notify } = useApp();
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      title: data.get('title').trim(),
      description: data.get('description').trim(),
      dueDate: data.get('dueDate') || null,
    };

    if (!values.title) {
      setErrors({ title: 'Title is required' });
      return focusFirstError(form);
    }

    setSaving(true);
    setErrors({});
    try {
      await onSubmit(values);
      if (!task) {
        form.reset();
        form.elements.title.focus();
      }
    } catch (error) {
      setErrors(error.details);
      notify(error.message);
      focusFirstError(form);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <Field
        label="Title"
        name="title"
        defaultValue={task?.title}
        maxLength={TITLE_LIMIT}
        required
        autoComplete="off"
        autoFocus={Boolean(task)}
        error={errors.title}
      />
      <Field
        label="Description (optional)"
        name="description"
        as="textarea"
        rows={3}
        defaultValue={task?.description}
        error={errors.description}
      />
      <Field
        label="Due date (optional)"
        name="dueDate"
        type="date"
        defaultValue={task?.dueDate?.slice(0, 10)}
        error={errors.dueDate}
      />
      <div className="form-actions">
        {onCancel && <button type="button" className="button" onClick={onCancel}>Cancel</button>}
        <button className="button primary" aria-disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
