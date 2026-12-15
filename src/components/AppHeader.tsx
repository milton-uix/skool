// src/components/AppHeader.tsx
import React from 'react';
import styles from './AppHeader.module.css';
import IconHeaderLeading from '@/assets/icons/icon-header-leading.svg';
import IconPaperPlane from '@/assets/icons/icon-paper-plane.svg'; // inert trailing icon

/**
 * AppHeader – renders the wordmark, leading icon (inert), and trailing paper‑plane (inert).
 * The left icon behavior is unspecified – we ask the owner in the stage report.
 */
export const AppHeader: React.FC = () => {
  return (
    <header className={styles.header}>
      <img src={IconHeaderLeading} alt="" className={styles.leadingIcon} aria-hidden="true" />
      <h1 className={styles.wordmark}>skool</h1>
      <img src={IconPaperPlane} alt="" className={styles.trailingIcon} aria-hidden="true" />
    </header>
  );
};
