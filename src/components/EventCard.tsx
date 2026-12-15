// src/components/EventCard.tsx
// One card used by the Calendar and Updates lists. The WHOLE card is one tap target.
import React from 'react';
import base from './CalendarScreen.module.css';
import x from './EventCard.module.css';
import type { EventSummary } from '@/lib/api';
import { formatShortDate } from '@/lib/dateutil';
import IconLocation from '@/assets/icons/icon-location.svg';
import IconClock from '@/assets/icons/icon-clock.svg';
import IconDollar from '@/assets/icons/icon-dollar.svg';
import IconCaret from '@/assets/icons/icon-status-caret.svg';

const BADGE: Record<EventSummary['category'], { text: string; cls: string }> = {
  School: { text: 'SCHOOL', cls: base.badgeSchool },
  'In-Class': { text: 'IN-CLASS', cls: base.badgeInClass },
  Occasion: { text: 'OCCASION', cls: base.badgeOccasion },
};

interface EventCardProps {
  event: EventSummary;
  onOpen: (id: string) => void;
  highlight?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onOpen, highlight }) => {
  const expired = event.variant === 'expired';
  const completed = event.variant === 'completed';
  const p = Math.max(0, Math.min(100, event.percent));
  const badge = BADGE[event.category];
  const hasDetails = !!(event.location || event.time || event.deadline || event.requiresPayment);

  const open = () => onOpen(event.id);

  return (
    <article
      className={`${base.eventCard} ${x.cardPress} ${expired ? x.cardExpired : ''}`}
      role="link"
      tabIndex={0}
      data-testid="event-card"
      data-event-id={event.id}
      aria-label={`${event.title}, ${badge.text}, ${event.label}, ${p} percent`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
      style={highlight ? { outline: '2px solid var(--primary, #05354D)', outlineOffset: 2 } : undefined}
    >
      <div className={base.cardHeader}>
        <h4 className={`${base.cardTitle} ${expired ? x.titleExpired : ''}`}>{event.title}</h4>
        <span className={`${base.categoryBadge} ${badge.cls} ${expired ? x.badgeExpired : ''}`}>{badge.text}</span>
      </div>

      {event.facilityClosed && (
        <div className={x.availability} data-testid="facility-closed">
          <span>Facility Closed</span>
        </div>
      )}

      {!event.facilityClosed && hasDetails && (
        <div className={base.cardDetails}>
          <div className={base.metadataGroup}>
            {event.requiresPayment && (
              <span className={x.paymentPill}>
                <img src={IconDollar} alt="" />
                Payment Required
              </span>
            )}
            {event.location && (
              <div className={base.metaItem}>
                <img src={IconLocation} alt="" className={base.metaIcon} />
                <span>{event.location}</span>
              </div>
            )}
            {event.time && (
              <div className={base.metaItem}>
                <img src={IconClock} alt="" className={base.metaIcon} />
                <span>{event.time}</span>
              </div>
            )}
          </div>
          {event.deadline && (
            <div className={base.deadlineText}>
              Deadline:{' '}
              <span className={`${base.deadlineNumber} ${expired ? x.deadlineExpired : ''}`}>
                {formatShortDate(event.deadline)}
              </span>
            </div>
          )}
        </div>
      )}

      <hr className={base.divider} />

      <div className={x.footer}>
        <div className={x.statusTrack}>
          <div className={x.statusWrap} style={{ left: `${p}%`, transform: `translateX(-${p}%)` }}>
            <span
              className={`${base.statusBadge} ${completed ? x.tagCompleted : ''} ${expired ? x.tagExpired : ''}`}
              data-testid="status-label"
              style={{
                ...(p === 0 ? { borderBottomLeftRadius: 0 } : undefined),
                ...(p === 100 ? { borderBottomRightRadius: 0 } : undefined),
              }}
            >
              {event.label}
            </span>
            <svg
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className={`${x.caret} ${completed ? x.caretCompleted : ''} ${expired ? x.caretExpired : ''}`}
              style={{
                marginLeft: `${p}%`,
                transform: p === 0 || p === 100 ? 'translateX(-50%)' : `translateX(-${p}%)`,
                ...(p === 0 ? { clipPath: 'inset(0 0 0 50%)' } : undefined),
                ...(p === 100 ? { clipPath: 'inset(0 50% 0 0)' } : undefined),
              }}
            >
              <path d="M0 0H12L6 10L0 0Z" fill="currentColor" />
            </svg>
          </div>
        </div>
        <div className={x.track}>
          <div
            className={`${x.fill} ${completed ? x.fillCompleted : ''} ${expired ? x.fillExpired : ''}`}
            style={{ width: `${p}%` }}
          />
        </div>
        <span
          className={`${x.percent} ${completed ? x.percentCompleted : ''} ${expired ? x.percentExpired : ''}`}
        >
          {p}%
        </span>
      </div>
    </article>
  );
};

export default EventCard;
