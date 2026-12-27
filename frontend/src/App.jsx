import { MotionConfig } from 'motion/react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { api, onSessionExpired, setToken } from './api.js';
import { NoticeBar } from './components/NoticeBar.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { Dashboard } from './pages/Dashboard.jsx';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function App() {
  const [session, setSession] = useState({ status: 'checking', user: null });
  const [notice, setNotice] = useState(null);

  const notify = useCallback((message, type = 'error') => {
    setNotice({ id: Date.now(), message, type });
  }, []);
  const dismiss = useCallback(() => setNotice(null), []);

  const startSession = useCallback((data) => {
    setToken(data?.token ?? null);
    setSession({ status: 'ready', user: data?.user ?? null });
  }, []);

  // A page refresh clears the token from memory. The HttpOnly cookie brings it back.
  const restore = useCallback(async () => {
    try {
      startSession(await api('/auth/session'));
    } catch (error) {
      setSession({ status: 'failed', user: null });
      notify(error.message);
    }
  }, [notify, startSession]);

  useEffect(() => {
    onSessionExpired(() => {
      startSession(null);
      notify('Your session has ended. Please log in again.');
    });
    restore();
  }, [notify, restore, startSession]);

  const { status, user } = session;

  return (
    <MotionConfig reducedMotion="user">
      <AppContext value={{ user, startSession, notify, dismiss }}>
        {status === 'checking' && <p className="sr-only" role="status">Opening Daymark</p>}
        {status === 'failed' && (
          <main className="full-message">
            <h1>Daymark is not available right now</h1>
            <p>Your tasks are safe. Check your connection, then try again.</p>
            <button className="button primary" onClick={restore}>Try again</button>
          </main>
        )}
        {status === 'ready' && (
          <BrowserRouter>
            <Routes>
              <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
              <Route path="/login" element={user ? <Navigate to="/" replace /> : <AuthPage key="login" mode="login" />} />
              <Route path="/signup" element={user ? <Navigate to="/" replace /> : <AuthPage key="signup" mode="signup" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        )}
        <NoticeBar notice={notice} onDismiss={dismiss} />
      </AppContext>
    </MotionConfig>
  );
}
