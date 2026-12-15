// src/screens/EventDetailScreen.tsx
// One screen, three situations (normal, with payment, expired). The database tells us what is allowed;
// the screen shows it and sends the parent's taps. Everything a parent does here is saved for both parents.
import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import s from '@/components/EventDetail.module.css';
import cal from '@/components/CalendarScreen.module.css';
import { ScreenLayout } from '@/components/ScreenLayout';
import type { TabName } from '@/components/BottomBar';
import { useAppContext, useDetail, useDetailActions } from '@/lib/queries';
import { formatMoney, formatTimeRange, initialsOf, type UpdateDetail } from '@/lib/api';
import { daysBetween, formatAckStamp, formatChipDate, formatLogged, formatLongDate, useTodayYmd } from '@/lib/dateutil';
import IconBack from '@/assets/icons/icon-chevron-left.svg';
import IconCalendar from '@/assets/icons/icon-calendar.svg';
import IconClock from '@/assets/icons/icon-clock.svg';
import IconLocation from '@/assets/icons/icon-location.svg';
import IconCalendarClock from '@/assets/icons/icon-calendar-clock.svg';
import IconInfo from '@/assets/icons/icon-info-circle.svg';
import IconCheckBadge from '@/assets/icons/icon-check-badge.svg';
import IconClose from '@/assets/icons/icon-close-x.svg';
import IconPending from '@/assets/icons/icon-pending-clock.svg';
import IconCheckEmpty from '@/assets/icons/icon-checkbox-empty.svg';
import IconCheckMine from '@/assets/icons/icon-checkbox-mine.svg';
import IconCheckOther from '@/assets/icons/icon-checkbox-other.svg';
import IconLock from '@/assets/icons/icon-lock.svg';
import IconThumb from '@/assets/icons/icon-thumbs-up.svg';
import IconStatusCheck from '@/assets/icons/icon-status-check-glyph.svg';

const BADGE = {
  School: { text: 'SCHOOL', cls: cal.badgeSchool },
  'In-Class': { text: 'IN-CLASS', cls: cal.badgeInClass },
  Occasion: { text: 'OCCASION', cls: cal.badgeOccasion },
} as const;
const ease = [0.22, 1, 0.36, 1] as const;
const first = (n: string | null | undefined) => (n ?? '').replace(/\(you\)/i, '').trim().split(' ')[0];

const Body: React.FC<{ text: string }> = ({ text }) => (
  <div>
    {text.split(/\n\s*\n/).filter(Boolean).map((b, i) => {
      const lines = b.split('\n');
      if (lines.every((l) => l.trim().startsWith('• '))) return <ul key={i} className={s.list}>{lines.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>;
      return <p key={i} className={s.text}>{b}</p>;
    })}
  </div>
);

type StepKind = 'done' | 'pending' | 'muted' | 'red' | 'grey';
const buildSteps = (d: UpdateDetail): { long: boolean; steps: { key: string; label: string; kind: StepKind }[] } => {
  const st = d.state;
  if (st.stepper_variant === 'expired') {
    return { long: true, steps: [{ key: 'expired', label: 'Expired', kind: 'red' }, { key: 'ack', label: 'Acknowledge', kind: st.all_acked ? 'done' : 'grey' }] };
  }
  const steps: { key: string; label: string; kind: StepKind }[] = [{ key: 'ack', label: 'Acknowledge', kind: st.all_acked ? 'done' : 'pending' }];
  if (st.stepper_variant === 'payment') steps.push({ key: 'pay', label: 'Payment', kind: d.payment.paid ? 'done' : st.waived ? 'muted' : 'pending' });
  steps.push({ key: 'done', label: 'Complete', kind: d.completion.completed ? 'done' : 'pending' });
  return { long: false, steps };
};

export default function EventDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const today = useTodayYmd();
  const { data: d, isLoading, isError } = useDetail(id);
  const { data: ctx } = useAppContext();
  const act = useDetailActions(id ?? '');
  const [popup, setPopup] = useState(false);
  const [shake, setShake] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const from = ((location.state as { from?: TabName } | null)?.from ?? 'calendar') as TabName;
  const goBack = () => {
    setLeaving(true);
    window.setTimeout(() => {
      if (location.key !== 'default') navigate(-1); else navigate(`/${from}`, { replace: true });
    }, 240);
  };

  const header = (
    <header className={s.header} data-testid="detail-header">
      <button type="button" className={s.back} onClick={goBack} aria-label="Back" data-testid="back-button"><img src={IconBack} alt="" /></button>
      <h1 className={s.headerTitle}>{d?.title ?? ''}</h1>
      {d && <span className={`${cal.categoryBadge} ${BADGE[d.category].cls}`}>{BADGE[d.category].text}</span>}
    </header>
  );

  if (!d) {
    return (
      <ScreenLayout testId="detail-screen" header={header} activeTab={from} alertPlacement="top">
        <div className={s.missing}>{isLoading ? '' : isError ? 'Couldn’t load this update. Please try again.' : 'This update could not be found.'}</div>
      </ScreenLayout>
    );
  }

  const st = d.state;
  const me = ctx?.parent;
  const expiredLayout = st.layout === 'expired';
  const locked = !st.my_acked && !expiredLayout;
  const nudge = () => setShake((n) => n + 1);       // a tap on something not yet open nudges the Acknowledge button
  const myName = me?.display_name ?? '';

  // ----- deadline -----
  const left = d.deadline_date ? daysBetween(today, d.deadline_date) : null;
  const missed = !!d.deadline_date && (st.expired || (left !== null && left < 0));
  const countdown = left === null || missed ? null : left === 0 ? 'Due today' : left === 1 ? '1 day left' : `${left} days left`;
  const time = formatTimeRange(d.start_time, d.end_time);

  // ----- acknowledgement notice -----
  const notice = (() => {
    if (st.ack_count === 0) return { text: 'Waiting for both parent’s acknowledgment.', link: false, green: false };
    if (st.ack_count >= 2) return { text: 'Both parents have acknowledged this update.', link: true, green: true };
    return st.my_acked ? { text: 'Waiting for the other parent’s acknowledgment.', link: true, green: false } : { text: 'Waiting for your acknowledgment.', link: true, green: false };
  })();

  // ----- participation -----
  const p = d.participation;
  const myResp = p.responses.find((r) => r.parent_id === me?.id);
  const otherResp = p.responses.find((r) => r.parent_id !== me?.id);
  const otherName = otherResp?.display_name ?? ctx?.co_parent.display_name ?? '';
  const showParticipation = !expiredLayout && st.my_acked && p.responses.length > 0 && d.tasks.length === 0 && (p.can_respond || p.mine !== null || p.other !== null);
  const showTasks = !expiredLayout && d.tasks.length > 0;
  const showPayment = !expiredLayout && d.payment.requires_payment && !st.waived;
  const price = formatMoney(d.payment.amount_cents);
  const steps = buildSteps(d);
  const showCompletion = !expiredLayout && (st.can_complete || d.completion.completed);

  const respond = (dec: 'interested' | 'not_interested') => {
    if (locked) return nudge();
    if (!p.can_respond || myResp?.decision === dec) return;
    act.respond.mutate(dec);
  };

  const overlay = (
    <>
      <AnimatePresence>
        {st.my_acked && (
          <motion.div
            key="stepper"
            className={s.stepper}
            data-testid="stepper"
            initial={{ y: '120%', opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: 0.42, ease } }}
          >
            <AnimatePresence initial={false}>
              {showCompletion && (
                <motion.div
                  key="completion"
                  data-testid="completion-row"
                  initial={{ height: 0, opacity: 0, y: 16 }}
                  animate={{ height: 'auto', opacity: 1, y: 0, transition: { duration: 0.36, ease } }}
                  exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
                  style={{ overflow: 'hidden' }}
                >
                  <div className={s.completionRow}>
                    <p className={`${s.completionLabel} ${d.completion.completed ? s.completionLabelDone : s.completionLabelTodo}`}>
                      {d.completion.completed ? 'Completed' : 'Mark as complete'}
                    </p>
                    <button
                      type="button"
                      className={s.toggleBtn}
                      role="switch"
                      aria-checked={d.completion.completed}
                      aria-label="Mark as complete"
                      data-testid="complete-toggle"
                      onClick={() => { if (!d.completion.completed && st.can_complete) act.complete.mutate(); }}
                    >
                      <span className={s.toggleTrack}>
                        <motion.span
                          className={`${s.toggleThumb} ${d.completion.completed ? s.toggleDone : ''}`}
                          animate={{ x: d.completion.completed ? 24 : 0, width: d.completion.completed ? 18 : 16, height: d.completion.completed ? 18 : 16 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                        >
                          {d.completion.completed && <img src={IconStatusCheck} alt="" style={{ width: 10, height: 10 }} />}
                        </motion.span>
                      </span>
                    </button>
                  </div>
                  <hr className={s.rule} style={{ marginTop: 16 }} />
                </motion.div>
              )}
            </AnimatePresence>
            <div className={s.steps}>
              {steps.steps.map((step, i) => (
                <React.Fragment key={step.key}>
                  {i > 0 && <span className={`${s.connector} ${steps.long ? s.connectorLong : ''} ${steps.steps[i - 1].kind === 'done' && !steps.long ? s.connectorDone : ''}`} />}
                  <span className={`${s.step} ${step.kind === 'muted' ? s.stepMuted : ''}`}>
                    <span className={`${s.dot} ${step.kind === 'done' ? s.dotDone : ''} ${step.kind === 'red' ? s.dotRed : ''} ${step.kind === 'grey' ? s.dotFilledGrey : ''}`} />
                    <span className={`${s.stepLabel} ${step.kind === 'done' ? s.stepDone : ''} ${step.kind === 'red' ? s.stepRed : ''}`}>{step.label}</span>
                  </span>
                </React.Fragment>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {popup && (
          <motion.div className={s.overlay} data-testid="ack-popup" onClick={() => setPopup(false)} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.18 } }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
            <motion.div className={s.popup} onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.22, ease } }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}>
              <button type="button" className={s.popupClose} onClick={() => setPopup(false)} aria-label="Close"><img src={IconClose} alt="" /></button>
              <div className={s.popupRows}>
                {d.acknowledgements.map((a) => (
                  <div key={a.parent_id} className={s.popupRow}>
                    <span className={s.popupName}>{first(a.display_name)}{a.parent_id === me?.id ? ' (You)' : ''}</span>
                    {a.acknowledged && a.acknowledged_at ? <span className={s.popupTime}>{formatAckStamp(a.acknowledged_at)}</span>
                      : <span className={s.pending}><img src={IconPending} alt="" />Pending</span>}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return (
    <ScreenLayout testId="detail-screen" header={header} activeTab={from} overlay={overlay} bottomSpace={st.my_acked ? (showCompletion ? 190 : 120) : 0} alertPlacement="top">
      <div className={`${s.body} ${leaving ? s.leaving : s.detailEnter}`}>
        <section className={s.card} data-testid="detail-content">
          <div className={s.author}>
            <span className={s.avatar} aria-hidden="true">{d.author?.initials ?? initialsOf(d.author?.display_name ?? '')}</span>
            <div>
              <p className={s.authorName}>{d.author?.display_name}</p>
              <p className={s.authorRole}>{d.author?.role_title}</p>
            </div>
          </div>
          <hr className={s.rule} />
          <Body text={d.description} />
          <div className={s.chips}>
            <span className={s.chip}><img src={IconCalendar} alt="" />{formatChipDate(d.event_date)}</span>
            {time && <span className={s.chip}><img src={IconClock} alt="" />{time}</span>}
            {d.location && <span className={s.chip}><img src={IconLocation} alt="" />{d.location}</span>}
          </div>
          {d.deadline_date && (
            <>
              <hr className={s.rule} />
              <div className={s.deadline} data-testid="deadline-notice">
                <div className={s.deadlineLeft}>
                  <img src={IconCalendarClock} alt="" className={s.deadlineIcon} />
                  <div>
                    {missed ? (<><p className={`${s.deadlineDate} ${s.deadlineMissed}`}>Missed Deadline</p><p className={s.deadlineLabel}>Due: {formatLongDate(d.deadline_date)}</p></>)
                      : (<><p className={s.deadlineLabel}>Response Deadline</p><p className={s.deadlineDate}>{formatLongDate(d.deadline_date)}</p></>)}
                  </div>
                </div>
                {countdown && <span className={s.pill}>{countdown}</span>}
              </div>
            </>
          )}
        </section>

        {expiredLayout && p.final_conflict && (
          <p className={s.finalConflict} data-testid="final-conflict">Conflict in decisions – Marked as not interested</p>
        )}

        <AnimatePresence initial={false}>
          {st.can_ack && (
            <motion.div
              key="ack-action"
              className={s.ackWrap}
              exit={{ height: 0, opacity: 0, transition: { duration: 0.24 } }}
              style={{ overflow: 'hidden' }}
            >
              <motion.button
                key={shake}
                type="button"
                className={s.ackBtn}
                data-testid="ack-button"
                animate={shake ? { x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.32 } } : undefined}
                onClick={() => act.acknowledge.mutate()}
              >
                <span>Acknowledge</span>
                <img src={IconThumb} alt="" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`${s.notice} ${notice.green ? s.noticeGreen : ''}`} data-testid="ack-notice">
          <span className={s.noticeRow}><img src={notice.green ? IconCheckBadge : IconInfo} alt="" /><span>{notice.text}</span></span>
          {notice.link && <button type="button" className={s.noticeLink} onClick={() => setPopup(true)} data-testid="see-details">See Details</button>}
        </div>

        {showTasks && (
          <>
            <section className={`${s.card} ${s.cardTight} ${locked ? s.inert : ''}`} data-testid="todo-list">
              <h2 className={s.todoTitle}>To-Do List</h2>
              <hr className={s.rule} />
              {[...d.tasks].sort((a, b) => a.sort_order - b.sort_order).map((t) => {
                const canTap = st.can_toggle_tasks && (!t.completed || t.is_mine);
                return (
                  <div key={t.id} className={s.todoItem}>
                    <span className={s.todoLeft}>
                      <button
                        type="button"
                        className={s.checkBtn}
                        role="checkbox"
                        aria-checked={t.completed}
                        aria-disabled={!canTap}
                        aria-label={t.title}
                        data-testid={`task-${t.sort_order}`}
                        onClick={() => { if (locked) return nudge(); if (canTap) act.toggleTask.mutate({ taskId: t.id, checked: !t.completed }); }}
                      >
                        <img src={!t.completed ? IconCheckEmpty : t.is_mine ? IconCheckMine : IconCheckOther} alt="" />
                      </button>
                      <span className={s.todoText}>{t.title}</span>
                    </span>
                    <span className={s.todoBy}>{t.completed ? (t.is_mine ? '(You)' : first(t.completed_by_display_name)) : ''}</span>
                  </div>
                );
              })}
            </section>
            <p className={s.hint}>Both parents can see this selection.</p>
          </>
        )}

        {showParticipation && (
          <section className={`${s.card} ${locked ? s.inert : ''}`} data-testid="participation">
            <h2 className={s.question}>Is your kid interested?</h2>
            <div className={s.row}>
              <div className={s.who}>
                <span className={s.whoName}>{myName} (You)</span>
                {myResp?.submitted_at && <span className={s.whoLogged}>Logged {formatLogged(myResp.submitted_at)}</span>}
              </div>
              <span className={s.toggle}>
                <button type="button" aria-disabled={!p.can_respond} data-testid="answer-yes" className={`${s.optBtn} ${myResp?.decision !== 'not_interested' ? s.optOn : ''}`} onClick={() => respond('interested')}>Yes</button>
                <button type="button" aria-disabled={!p.can_respond} data-testid="answer-no" className={`${s.optBtn} ${myResp?.decision === 'not_interested' ? s.optOn : ''}`} onClick={() => respond('not_interested')}>No</button>
              </span>
            </div>
            <hr className={s.rule} />
            <div className={s.row}>
              <div className={s.who}>
                <span className={s.whoName}>{first(otherName)}</span>
                {otherResp?.submitted_at && <span className={s.whoLogged}>Logged {formatLogged(otherResp.submitted_at)}</span>}
              </div>
              {otherResp?.decision ? <span className={s.otherPill}>{otherResp.decision === 'interested' ? 'Yes' : 'No'}</span>
                : <span className={s.pending}><img src={IconPending} alt="" />Pending</span>}
            </div>
            <AnimatePresence initial={false}>
              {p.conflict_visible && (
                <motion.div className={s.conflict} data-testid="conflict-notice" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1, transition: { duration: 0.26, ease } }} exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }} style={{ overflow: 'hidden' }}>
                  <p className={s.conflictTitle}>Decisions Differ</p>
                  <p className={s.conflictText}>
                    Both parents must agree on the same response by {formatChipDate(d.deadline_date ?? d.event_date)}. If no agreement is reached, it will be considered “Not Interested”, and the child will not be eligible to participate.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}

        {showPayment && (
          <div className={`${s.payWrap} ${locked ? s.inert : ''}`} data-testid="payment">
            {d.payment.paid ? (
              <p className={s.paid}>{d.payment.paid_by_parent_id === me?.id ? 'You' : first(d.payment.paid_by_display_name)} paid {price}</p>
            ) : (
              <button
                type="button"
                className={`${s.payBtn} ${st.can_pay ? s.payReady : ''}`}
                aria-disabled={!st.can_pay}
                data-testid="pay-button"
                onClick={() => { if (locked) return nudge(); if (st.can_pay) act.pay.mutate(); }}
              >
                {!st.can_pay && <img src={IconLock} alt="" />}
                <span>Pay now</span>
                {price && <b>{price}</b>}
              </button>
            )}
          </div>
        )}
      </div>
    </ScreenLayout>
  );
}
