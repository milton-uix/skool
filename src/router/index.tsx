import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CalendarScreen from '@/screens/CalendarScreen';
import UpdatesScreen from '@/screens/UpdatesScreen';
import MoreScreen from '@/screens/MoreScreen';
import EventDetailScreen from '@/screens/EventDetailScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { Guard } from './Guard';

export const AppRoutes: React.FC<{ bootToCalendar?: boolean }> = ({ bootToCalendar = true }) => (
  <Guard bootToCalendar={bootToCalendar}>
    <Routes>
      <Route path="/calendar" element={<CalendarScreen />} />
      <Route path="/updates" element={<UpdatesScreen />} />
      <Route path="/more" element={<MoreScreen />} />
      <Route path="/event/:id" element={<EventDetailScreen />} />
      <Route path="/login" element={<LoginScreen />} />
      <Route path="*" element={<Navigate to="/calendar" replace />} />
    </Routes>
  </Guard>
);

export default AppRoutes;
