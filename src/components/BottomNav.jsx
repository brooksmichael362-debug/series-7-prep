import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { label: 'Home', icon: '🏠', path: '/' },
    { label: 'Learn', icon: '📚', path: '/learn' },
    { label: 'Exam', icon: '📝', path: '/exam' },
    { label: 'Cards', icon: '🃏', path: '/cards' },
    { label: 'Profile', icon: '👤', path: '/profile' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-[#131F24] border-t border-[#58CC02]/20 flex items-center justify-around px-2 z-40">
      {tabs.map((tab) => (
        <button
          key={tab.path}
          onClick={() => navigate(tab.path)}
          className={`flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-all duration-200 ${
            isActive(tab.path)
              ? 'bg-[#58CC02]/20 text-[#58CC02]'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <span className="text-2xl mb-1">{tab.icon}</span>
          <span className="text-xs font-medium">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
