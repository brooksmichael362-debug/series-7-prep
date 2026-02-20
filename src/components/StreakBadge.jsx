import React from 'react';

export default function StreakBadge({ streak = 0 }) {
  const hasStreak = streak > 0;

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
        hasStreak
          ? 'bg-gradient-to-r from-[#58CC02]/20 to-[#58CC02]/10 border border-[#58CC02]/30'
          : 'bg-gray-800 border border-gray-700'
      }`}
    >
      <span
        className={`text-3xl transition-transform duration-500 ${
          hasStreak ? 'animate-bounce' : ''
        }`}
      >
        🔥
      </span>
      <div className="flex flex-col">
        {hasStreak ? (
          <>
            <span className="text-white font-bold text-lg">{streak}</span>
            <span className="text-gray-300 text-xs">day streak</span>
          </>
        ) : (
          <>
            <span className="text-gray-400 text-sm font-medium">
              Start your streak!
            </span>
            <span className="text-gray-500 text-xs">
              Complete a lesson today
            </span>
          </>
        )}
      </div>
    </div>
  );
}
