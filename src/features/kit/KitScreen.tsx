import React from 'react';

export const KitScreen: React.FC = () => {
  return (
    <div style={{ padding: '24px', color: 'var(--primary)', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '28px', textTransform: 'capitalize' }}>
        skool kit
      </h1>
      <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
        Design System & Base Component Visual Kit (Dev-only)
      </p>

      <section style={{ marginTop: '24px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Color Swatches</h2>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            ['Primary', 'var(--primary)'],
            ['School', 'var(--cat-school)'],
            ['In-Class', 'var(--cat-inclass)'],
            ['Occasion', 'var(--cat-occasion)'],
            ['Green', 'var(--green)'],
            ['Red', 'var(--red)'],
            ['Chip', 'var(--chip)'],
            ['Surface', 'var(--surface)'],
          ].map(([label, color]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '8px',
                  backgroundColor: color,
                  border: '1px solid var(--border-2)',
                  boxShadow: 'var(--shadow-card)',
                }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-2)' }}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: '24px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Semantic Icons Sample</h2>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <img src="/src/assets/icons/icon-header-leading.svg" alt="leading" width={20} height={20} />
          <img src="/src/assets/icons/icon-paper-plane.svg" alt="plane" width={20} height={20} />
          <img src="/src/assets/icons/icon-location.svg" alt="location" width={16} height={16} />
          <img src="/src/assets/icons/icon-clock.svg" alt="clock" width={16} height={16} />
          <img src="/src/assets/icons/icon-thumbs-up.svg" alt="thumbs" width={18} height={18} />
          <img src="/src/assets/icons/icon-lock.svg" alt="lock" width={16} height={16} />
          <img src="/src/assets/icons/icon-eye.svg" alt="eye" width={20} height={20} />
          <img src="/src/assets/icons/icon-eye-off.svg" alt="eye-off" width={20} height={20} />
        </div>
      </section>
    </div>
  );
};

export default KitScreen;
