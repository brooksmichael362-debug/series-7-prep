import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { CHAPTERS } from '../data/questions';

export default function TopicMap() {
  const { state } = useGame();
  const navigate = useNavigate();

  // Calculate if a chapter is available (chapter 1 is always available, others require previous completion)
  const isChapterAvailable = (chapterId) => {
    if (chapterId === 1) return true;
    const previousChapterProgress = state.topicProgress[chapterId - 1];
    return previousChapterProgress && previousChapterProgress.level >= 1;
  };

  // Calculate chapter status
  const getChapterStatus = (chapter) => {
    const progress = state.topicProgress[chapter.id];
    const level = progress?.level || 1;
    const questionsAnswered = progress?.questionsAnswered || 0;
    const completedLevels = progress?.completedLevels || [];

    if (!isChapterAvailable(chapter.id)) {
      return { status: 'locked', level, completionPercentage: 0 };
    }

    if (level >= 5 && completedLevels.includes(5)) {
      return { status: 'completed', level: 5, completionPercentage: 100 };
    }

    return { status: 'available', level, completionPercentage: Math.min(100, (level / 5) * 100) };
  };

  const handleChapterClick = (chapter) => {
    if (isChapterAvailable(chapter.id)) {
      navigate(`/lesson/${chapter.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#131F24] text-white pb-20">
      {/* Header */}
      <div className="px-4 pt-6 pb-6 border-b border-gray-700/30">
        <h1 className="text-3xl font-bold mb-1">Topic Map</h1>
        <p className="text-gray-400">Master the Series 7 exam topics</p>
      </div>

      {/* Scrollable Chapter List */}
      <div className="px-4 py-6">
        <div className="space-y-6">
          {CHAPTERS.map((chapter, index) => {
            const chapterStatus = getChapterStatus(chapter);
            const isAvailable = isChapterAvailable(chapter.id);
            const isLocked = !isAvailable;
            const isCompleted = chapterStatus.status === 'completed';

            // Alternate zigzag pattern (odd chapters left, even right)
            const isRightAligned = (chapter.id - 1) % 2 === 1;

            return (
              <div
                key={chapter.id}
                className={`flex ${isRightAligned ? 'flex-row-reverse' : ''} gap-6 items-start`}
              >
                {/* Connecting line */}
                <div className="flex-shrink-0 w-1 h-full min-h-[120px] bg-gradient-to-b from-[#58CC02]/30 to-gray-700/30 mx-4" />

                {/* Chapter Node */}
                <div
                  onClick={() => handleChapterClick(chapter)}
                  className={`flex-1 relative cursor-pointer transition-all duration-300 ${
                    isLocked ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                  }`}
                >
                  <div
                    className={`
                      p-4 rounded-xl border-2 transition-all duration-300
                      ${
                        isCompleted
                          ? 'bg-[#1A2C34] border-yellow-500/60 shadow-lg shadow-yellow-500/10'
                          : isAvailable
                          ? 'bg-[#1A2C34] border-[#58CC02]/60 hover:border-[#58CC02] hover:shadow-lg hover:shadow-[#58CC02]/10'
                          : 'bg-gray-800 border-gray-700'
                      }
                    `}
                  >
                    {/* Locked Badge */}
                    {isLocked && (
                      <div className="absolute -top-3 -right-3 bg-gray-700 rounded-full p-1.5">
                        <span className="text-lg">🔒</span>
                      </div>
                    )}

                    {/* Chapter Icon */}
                    <div className="text-4xl mb-3 flex items-center justify-between">
                      <span>{chapter.icon}</span>
                      {isCompleted && (
                        <span className="text-2xl animate-bounce">✨</span>
                      )}
                    </div>

                    {/* Chapter Title */}
                    <h3 className="font-bold text-lg mb-1 text-white">
                      {chapter.title}
                    </h3>

                    {/* Chapter Description */}
                    <p className="text-sm text-gray-400 mb-4">
                      {chapter.description}
                    </p>

                    {/* Level Indicator */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-300">
                          Level
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            isCompleted ? 'text-yellow-400' : 'text-[#58CC02]'
                          }`}
                        >
                          {chapterStatus.level}/5
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            isCompleted ? 'bg-yellow-500' : 'bg-[#58CC02]'
                          }`}
                          style={{
                            width: `${chapterStatus.completionPercentage}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-2">
                      {isCompleted && (
                        <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded-full border border-yellow-500/30">
                          Mastered
                        </span>
                      )}
                      {isAvailable && !isCompleted && (
                        <span className="inline-block px-3 py-1 bg-[#58CC02]/20 text-[#58CC02] text-xs font-semibold rounded-full border border-[#58CC02]/30">
                          In Progress
                        </span>
                      )}
                      {isLocked && (
                        <span className="inline-block px-3 py-1 bg-gray-700 text-gray-400 text-xs font-semibold rounded-full border border-gray-600">
                          Locked
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-12 pt-6 border-t border-gray-700/30">
          <h3 className="text-sm font-semibold text-gray-300 mb-4">Legend</h3>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#58CC02]/60 border border-[#58CC02]"></div>
              <span className="text-gray-400">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500/60 border border-yellow-500"></div>
              <span className="text-gray-400">Mastered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-700 border border-gray-600"></div>
              <span className="text-gray-400">Locked</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
