// src/screens/MoreScreen.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '@/components/MoreScreen.module.css';
import { ScreenLayout } from '@/components/ScreenLayout';
import { useSession } from '@/lib/useSession';
import { resetTabState } from '@/lib/tabState';

// Four inert "Coming Soon" tiles, exactly as in the Figma frame.
const TILES = [1, 2, 3, 4];

export default function MoreScreen() {
  const { logout } = useSession();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const confirmLogout = async () => {
    setShowLogout(false);
    await logout();
    resetTabState();
    navigate('/login', { replace: true });
  };

  return (
    <ScreenLayout testId="more-screen" activeTab="more">
      <section className={styles.menuGrid} data-name="MenuGrid">
        {TILES.map((n) => (
          <div key={n} className={styles.menuTile} data-name="MenuTile" aria-disabled="true">
            <div className={styles.tilePlaceholder} />
            <p className={styles.tileLabel}>Coming Soon</p>
          </div>
        ))}
      </section>

      <div className={styles.logoutContainer}>
        <button className={styles.logoutButton} onClick={() => setShowLogout(true)} data-testid="logout-button">
          LOGOUT
        </button>
      </div>

      {showLogout && (
        <div className={styles.modalOverlay} onClick={() => setShowLogout(false)} role="presentation">
          <div
            className={styles.modalCard}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 id="logout-title" className={styles.modalTitle}>Log out?</h4>
            <p className={styles.modalMessage}>Are you sure you want to log out?</p>
            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={() => setShowLogout(false)}>Cancel</button>
              <button className={styles.confirmBtn} onClick={confirmLogout} data-testid="confirm-logout">Log out</button>
            </div>
          </div>
        </div>
      )}
    </ScreenLayout>
  );
}
