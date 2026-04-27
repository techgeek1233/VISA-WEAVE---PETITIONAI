import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/petitions': 'Petitions',
  '/documents': 'Documents',
  '/ai-chat':   'AI Assistant',
  '/admin':     'Admin Panel',
  '/settings':  'Settings',
};

export default function DashboardLayout() {
  const location = useLocation();
  const title = Object.entries(pageTitles).find(([k]) => location.pathname.startsWith(k))?.[1] || 'PetitionAI';

  return (
    <div className="flex h-screen overflow-hidden bg-dark-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
