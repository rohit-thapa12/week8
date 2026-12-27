import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { useApp } from '../App.jsx';
import { Field, focusFirstError } from '../components/Field.jsx';
import { dayOf, monthOf, today, weekdayOf } from '../dates.js';

const copy = {
  login: {
    heading: 'Log in',
    submit: 'Log in',
    busy: 'Logging in…',
    other: <>New to Daymark? <Link to="/signup">Create an account</Link></>,
  },
  signup: {
    heading: 'Create your account',
    submit: 'Create account',
    busy: 'Creating account…',
    other: <>Already have an account? <Link to="/login">Log in</Link></>,
  },
};

function findProblems({ name, email, password }, isSignup) {
  const problems = {};
  if (isSignup && !name.trim()) problems.name = 'Enter your name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) problems.email = 'Enter a valid email address';
  if (!password) problems.password = 'Enter your password';
  else if (isSignup && password.length < 8) problems.password = 'Use at least 8 characters';
  return problems;
}

export function AuthPage({ mode }) {
  const { startSession, notify, dismiss } = useApp();
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const isSignup = mode === 'signup';
  const text = copy[mode];
  const date = today();

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));

    const problems = findProblems(values, isSignup);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return focusFirstError(form);

    setSending(true);
    try {
      const data = await api(`/auth/${mode}`, { method: 'POST', body: values });
      dismiss();
      startSession(data);
    } catch (error) {
      setErrors(error.details);
      notify(error.message);
      setSending(false);
      focusFirstError(form);
    }
  }

  return (
    <main className="auth">
      <section className="auth-day" aria-hidden="true">
        <div className="calendar-page">
          <span className="calendar-month">{monthOf(date)}</span>
          <span className="calendar-day">{dayOf(date)}</span>
          <span className="calendar-weekday">{weekdayOf(date)}</span>
        </div>
      </section>

      <section className="auth-panel">
        <p className="brand"><img src="/favicon.svg" alt="" />Daymark</p>
        <h1>{text.heading}</h1>
        <form onSubmit={handleSubmit} noValidate>
          {isSignup && <Field label="Name" name="name" autoComplete="name" maxLength={60} error={errors.name} />}
          <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            hint={isSignup ? 'At least 8 characters' : undefined}
            error={errors.password}
          />
          <button className="button primary wide" aria-disabled={sending}>{sending ? text.busy : text.submit}</button>
        </form>
        <p className="auth-other">{text.other}</p>
      </section>
    </main>
  );
}
