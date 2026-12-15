// src/components/BottomBar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './BottomBar.module.css';

import IconCalendarActive from '@/assets/icons/icon-nav-calendar-active.svg';
import IconCalendarInactive from '@/assets/icons/icon-nav-calendar-inactive.svg';
import IconUpdatesActive from '@/assets/icons/icon-nav-updates-active.svg';
import IconUpdatesInactive from '@/assets/icons/icon-nav-updates-inactive.svg';
import IconMoreActive from '@/assets/icons/icon-nav-more-active.svg';
import IconMoreInactive from '@/assets/icons/icon-nav-more-inactive.svg';

export type TabName = 'calendar' | 'updates' | 'more';

interface BottomBarProps {
  /** Force a tab to look active (used on event detail screens). */
  active?: TabName;
}

export const BottomBar: React.FC<BottomBarProps> = ({ active }) => {
  const forced = (tab: TabName, isActive: boolean) => (active ? active === tab : isActive);
  return (
    <div className={styles.bottomBarContainer} data-name="BottomBar">
      <nav className={styles.bottomNav} data-name="BottomNavigation">
        <NavLink
          to="/calendar"
          className={({ isActive }) =>
            `${styles.navItem} ${forced('calendar', isActive) ? styles.navItemActive : styles.navItemInactive}`
          }
        >
          {({ isActive: routeActive }) => {
            const isActive = forced('calendar', routeActive);
            return (
            <>
              <img
                src={isActive ? IconCalendarActive : IconCalendarInactive}
                alt="Calendar"
                className={styles.icon}
              />
              {isActive && <span className={styles.label}>Calendar</span>}
            </>
            );
          }}
        </NavLink>

        <NavLink
          to="/updates"
          className={({ isActive }) =>
            `${styles.navItem} ${forced('updates', isActive) ? styles.navItemActive : styles.navItemInactive}`
          }
        >
          {({ isActive: routeActive }) => {
            const isActive = forced('updates', routeActive);
            return (
            <>
              <img
                src={isActive ? IconUpdatesActive : IconUpdatesInactive}
                alt="Updates"
                className={styles.icon}
              />
              {isActive && <span className={styles.label}>Updates</span>}
            </>
            );
          }}
        </NavLink>

        <NavLink
          to="/more"
          className={({ isActive }) =>
            `${styles.navItem} ${forced('more', isActive) ? styles.navItemActive : styles.navItemInactive}`
          }
        >
          {({ isActive: routeActive }) => {
            const isActive = forced('more', routeActive);
            return (
            <>
              <img
                src={isActive ? IconMoreActive : IconMoreInactive}
                alt="More"
                className={styles.icon}
              />
              {isActive && <span className={styles.label}>More</span>}
            </>
            );
          }}
        </NavLink>
      </nav>
      <div className={styles.homeIndicator} />
    </div>
  );
};

export default BottomBar;
