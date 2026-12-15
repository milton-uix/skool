import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from '@/app/AppShell';
import ErrorBoundary from '@/components/ErrorBoundary';

import AppRoutes from '@/router';

// Dev-only Kit route lazy loader
const KitScreen = React.lazy(() => import('@/features/kit/KitScreen'));

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppShell>
          <AppRoutes />
          {import.meta.env.DEV && (
            <Routes>
              <Route
                path="/__kit"
                element={
                  <React.Suspense fallback={null}>
                    <KitScreen />
                  </React.Suspense>
                }
              />
            </Routes>
          )}

        </AppShell>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
