// src/components/Toast.tsx — a small message that rises above the bottom bar for 3 seconds.
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ToastApi { error: (msg?: string) => void }
const Ctx = createContext<ToastApi>({ error: () => {} });
export const useToast = () => useContext(Ctx);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const error = useCallback((m = 'Couldn’t save. Please try again.') => {
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 3000);
  }, []);
  const api = useMemo(() => ({ error }), [error]);
  return (
    <Ctx.Provider value={api}>
      {children}
      <AnimatePresence>
        {msg && (
          <motion.div
            role="alert"
            data-testid="toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}
            style={{
              position: 'fixed', left: '50%', bottom: 'calc(var(--bottombar-h, 72px) + 28px)', transform: 'translateX(-50%)',
              zIndex: 90, background: '#fff', color: 'var(--red, #C94C4C)', borderRadius: 12, padding: '10px 16px',
              boxShadow: '1px 1px 6px rgba(0,0,0,.2)', fontFamily: 'var(--font-sans)', fontSize: 13, maxWidth: 340,
            }}
          >
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
};
