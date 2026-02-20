import React from 'react';

export default function XPBar({ xp = 0 }) {
  const xpPerLevel = 100;
  const currentLevel = Math.floor(xp / xpPerLevel) + 1;
  const xpInCurrentLevel = xp % xpPerLevel;
  const progressPercentage = (xpInCurrentLevel / xpPerLevel) * 100;

  return (
    <div className="w-full px-4 py-3 bg-[#131F24] rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-white font-semibold text-sm">Level {currentLevel}</span>
        <span className="text-gray-400 text-xs">
          {xpInCurrentLevel}/{xpPerLevel}
        </span>
      </div>
      <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden shadow-inner">
        <div
          className="h-full bg-[#58CC02] transition-all duration-500 ease-out rounded-full shadow-lg"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}
