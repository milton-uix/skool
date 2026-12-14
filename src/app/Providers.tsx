// src/app/Providers.tsx — everything the screens rely on, in one place.
import React from 'react';
import { MotionConfig } from 'framer-motion';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/Toast';
import { SessionProvider, useSession } from '@/lib/useSession';
import { AlertProvider } from '@/components/alert/AlertProvider';
import { useRealtimeSync } from '@/lib/queries';

const RealtimeBridge: React.FC = () => {
  const { session } = useSession();
  useRealtimeSync(!!session);
  return null;
};

export const makeQueryClient = () => new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: true } } });

export const Providers: React.FC<{ client?: QueryClient; children: React.ReactNode }> = ({ client, children }) => {
  const [qc] = React.useState(() => client ?? makeQueryClient());
  return (
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <SessionProvider>
          <MotionConfig reducedMotion="user">
            <AlertProvider>
              <RealtimeBridge />
              {children}
            </AlertProvider>
          </MotionConfig>
        </SessionProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
};
