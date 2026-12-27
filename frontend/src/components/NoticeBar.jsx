import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { Icon } from './Icon.jsx';

export function NoticeBar({ notice, onDismiss }) {
  // Errors stay until they are closed, so nobody misses them.
  useEffect(() => {
    if (notice?.type !== 'success') return;
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [notice, onDismiss]);

  return (
    <div className="notice-region" role={notice?.type === 'success' ? 'status' : 'alert'}>
      <AnimatePresence mode="popLayout">
        {notice && (
          <motion.div
            key={notice.id}
            className={`notice ${notice.type}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
          >
            <p>{notice.message}</p>
            <button className="icon-button" onClick={onDismiss} aria-label="Dismiss message">
              <Icon name="close" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
