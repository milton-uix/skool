// src/router/Guard.tsx
// - No session -> /login.
// - Session on /login or "/" -> /calendar.
// - A page load / reopened app always starts on the Calendar (owner rule), but moving between tabs afterwards is free.
import { useRef, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '@/lib/useSession';

export const Guard = ({ children, bootToCalendar = true }: { children: ReactNode; bootToCalendar?: boolean }) => {
  const { session, ready } = useSession();
  const { pathname } = useLocation();
  const booted = useRef(false);

  if (!ready) return null;
  if (!session) return pathname === '/login' ? <>{children}</> : <Navigate to="/login" replace />;

  const firstLoad = !booted.current;
  booted.current = true;
  if (pathname === '/login' || pathname === '/') return <Navigate to="/calendar" replace />;
  if (bootToCalendar && firstLoad && pathname !== '/calendar') return <Navigate to="/calendar" replace />;
  return <>{children}</>;
};

export default Guard;
