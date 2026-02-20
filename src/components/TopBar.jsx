import React from 'react';
import { useGame } from '../context/GameContext';

export default function TopBar() {
  const { state } = useGame();

  return (
    <div className="fixed top-0 left-0 right-0 h-14 bg-[#131F24] border-b border-[#58CC02]/20 flex items-center justify-between px-4 z-40">
      {/* Streak Section - Left */}
      <div className="flex items-center gap-2">
        <span className="text-xl">🔥</span>
        <span className="text-white font-semibold text-sm">{state.streak}</span>
      </div>

      {/* XP Section - Center */}
      <div className="flex items-center gap-2">
        <span className="text-lg">⭐</span>
        <span className="text-white font-semibold text-sm">{state.xp}</span>
      </div>

      {/* Hearts Section - Right */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-white font-semibold">
          ❤️ x {state.hearts}
        </span>
      </div>
    </div>
  );
}
