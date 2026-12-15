// src/components/GateHint.tsx — "Acknowledge the oldest updates to see more" (the 15-day limit).
import React from 'react';
import s from './CalendarExtras.module.css';

export const GateHint: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" className={s.gateHint} onClick={onClick} data-testid="gate-hint">
    Acknowledge the <u>oldest updates</u> to see more
  </button>
);
