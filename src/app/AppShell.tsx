import React from 'react';
import styles from './AppShell.module.css';

interface AppShellProps {
  children?: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className={styles.shell} data-testid="app-shell">
      <div className={styles.content}>{children}</div>
    </div>
  );
};

export default AppShell;
