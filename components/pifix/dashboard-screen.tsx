'use client';

import React from 'react';

export interface DashboardProps {
  onOpenProfile?: () => void;
  onNavigate?: (tab: string) => void;
}

export function DashboardScreen({
  onOpenProfile,
  onNavigate,
}: DashboardProps) {
  const handleProfileClick = () => {
    if (typeof onOpenProfile === 'function') {
      onOpenProfile();
    } else if (typeof onNavigate === 'function') {
      onNavigate('profile');
    } else {
      console.warn('No profile navigation handler provided.');
    }
  };

  const handleHomeClick = () => {
    if (typeof onNavigate === 'function') {
      onNavigate('home');
    }
  };

  return (
    <div className="flex flex-col h-full min-h-screen bg-gray-50">
      {/* Top Header */}
      <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">PiFixs Dashboard</h1>
        <button
          onClick={handleProfileClick}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          type="button"
        >
          Profile
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4">
        <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-700">
            Welcome to PiFixs
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Select an option or navigate to your profile to update your details.
          </p>
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav aria-label="Main Navigation" className="p-4 bg-white border-t border-gray-200">
        <div className="flex justify-around">
          <button
            onClick={handleHomeClick}
            className="text-sm font-medium text-gray-600 hover:text-blue-600"
            type="button"
          >
            Home
          </button>
          <button
            onClick={handleProfileClick}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 font-semibold"
            type="button"
          >
            Profile
          </button>
        </div>
      </nav>
    </div>
  );
}
