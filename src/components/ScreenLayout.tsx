// src/components/ScreenLayout.tsx
// Shared page frame: fixed header, optional fixed "top" area, ONE scrolling area, bottom bar.
import React from 'react';
import styles from './ScreenLayout.module.css';
import { AppHeader } from './AppHeader';
import { BottomBar, type TabName } from './BottomBar';
import { AlertCompactBar } from './alert/AlertProvider';

interface ScreenLayoutProps {
  children: React.ReactNode;
  /** Fixed area between the header and the scrolling area (search bar, calendar, filters…). */
  top?: React.ReactNode;
  /** Replaces the default AppHeader (used by the event detail screen). */
  header?: React.ReactNode;
  /** Which tab to show as active (detail screens pass the tab they were opened from). */
  activeTab?: TabName;
  /** Extra space under the scrolling content so the last item clears the bottom bar / fixed cards. */
  bottomSpace?: number;
  scrollRef?: React.Ref<HTMLDivElement>;
  onScroll?: React.UIEventHandler<HTMLDivElement>;
  /** Content that floats above the scroll area (e.g. the Today button). */
  overlay?: React.ReactNode;
  testId?: string;
  /** Where the compact closure bar sits: under the header (default) or above it (event details). */
  alertPlacement?: 'below-header' | 'top';
}

export const ScreenLayout: React.FC<ScreenLayoutProps> = ({
  children, top, header, activeTab, bottomSpace, scrollRef, onScroll, overlay, testId, alertPlacement = 'below-header',
}) => (
  <div className={styles.screen} data-testid={testId}>
    {alertPlacement === 'top' && <AlertCompactBar />}
    {header ?? <AppHeader />}
    {alertPlacement !== 'top' && <AlertCompactBar />}
    {top}
    <div
      className={`${styles.scroll} scroll-container`}
      ref={scrollRef}
      onScroll={onScroll}
      data-testid="scroll-area"
      style={bottomSpace ? { paddingBottom: `calc(${bottomSpace}px + var(--bottombar-h, 72px) + 32px)` } : undefined}
    >
      {children}
    </div>
    {overlay}
    <BottomBar active={activeTab} />
  </div>
);

export default ScreenLayout;
