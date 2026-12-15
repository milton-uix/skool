// src/components/alert/AlertProvider.tsx
// The school-closure alert. Expanded popup on the first open of the day -> compact bar after "I Acknowledge".
// Only the button closes the popup (not an outside tap, not Android Back). The database remembers who acknowledged.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import s from './Alert.module.css';
import { useAlertQuery, useAcknowledgeAlert } from '@/lib/queries';
import { useSession } from '@/lib/useSession';
import { useTodayYmd } from '@/lib/dateutil';
import type { ActiveAlert } from '@/lib/api';
import IconExpanded from '@/assets/icons/icon-alert-expanded.svg';
import IconCompact from '@/assets/icons/icon-alert-compact.svg';

interface AlertUi {
  alert: ActiveAlert | null;
  expanded: boolean;
  showCompact: boolean;
  openExpanded: () => void;
}
const Ctx = createContext<AlertUi>({ alert: null, expanded: false, showCompact: false, openExpanded: () => {} });
export const useAlertUi = () => useContext(Ctx);

const Body: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(is closed today \([^)]*\))/);
  return <p className={s.body}>{parts.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <React.Fragment key={i}>{p}</React.Fragment>))}</p>;
};

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useSession();
  const today = useTodayYmd();
  const { data } = useAlertQuery(today, !!session);
  const ackMutation = useAcknowledgeAlert(today);
  const alert = session ? data ?? null : null;
  const [forced, setForced] = useState(false);

  const expanded = !!alert && (!alert.acknowledged_by_me || forced);
  const showCompact = !!alert && alert.acknowledged_by_me && !forced;

  const openExpanded = useCallback(() => setForced(true), []);
  const acknowledge = () => {
    if (!alert) return;
    if (!alert.acknowledged_by_me) ackMutation.mutate(alert.id);
    setForced(false);
  };

  // Android Back must not close the popup: keep one history entry in front of it.
  useEffect(() => {
    if (!expanded) return;
    window.history.pushState({ alertGuard: true }, '');
    const onPop = () => window.history.pushState({ alertGuard: true }, '');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [expanded]);

  const value = useMemo(() => ({ alert, expanded, showCompact, openExpanded }), [alert, expanded, showCompact, openExpanded]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <AnimatePresence>
        {expanded && alert && (
          <motion.div
            className={s.overlay}
            data-testid="alert-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <motion.div
              className={s.card}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="alert-title"
              layoutId="school-alert"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
            >
              <div className={s.head}>
                <img src={IconExpanded} alt="" />
                <div>
                  <h2 id="alert-title" className={s.title}>{alert.title}</h2>
                  <p className={s.sub}>{alert.alert_label}</p>
                </div>
              </div>
              <Body text={alert.message} />
              <div className={s.actions}>
                <button type="button" className={s.ack} onClick={acknowledge} autoFocus data-testid="alert-ack">I Acknowledge</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
};

/** The thin red bar. Sits under the header on most screens and above it on event-detail screens. */
export const AlertCompactBar: React.FC = () => {
  const { alert, showCompact, openExpanded } = useAlertUi();
  return (
    <AnimatePresence initial={false}>
      {showCompact && alert && (
        <motion.button
          type="button"
          className={s.compact}
          data-testid="alert-compact"
          onClick={openExpanded}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto', transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
        >
          <span className={s.compactLeft}>
            <img src={IconCompact} alt="" />
            <span className={s.compactText}>{alert.title} - {alert.alert_label}</span>
          </span>
          <span className={s.compactLink}>See Details</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};
