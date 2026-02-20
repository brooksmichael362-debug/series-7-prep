import React, { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { CHAPTERS } from '../data/questions';

// Badge definitions
const BADGE_DEFINITIONS = [
  {
    id: 'first_steps',
    name: 'First Steps',
    description: 'Answer your first question',
    icon: '👣',
    condition: (state) => {
      const totalQuestions = Object.values(state.topicProgress).reduce(
        (sum, p) => sum + p.questionsAnswered,
        0
      );
      return totalQuestions >= 1;
    },
  },
  {
    id: 'perfect_lesson',
    name: 'Perfect Lesson',
    description: 'Score 100% on a lesson',
    icon: '💯',
    condition: (state) => {
      return Object.values(state.topicProgress).some((p) => {
        return p.questionsAnswered > 0 && p.correctAnswers === p.questionsAnswered;
      });
    },
  },
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day streak',
    icon: '⚔️',
    condition: (state) => state.streak >= 7,
  },
  {
    id: 'century',
    name: 'Century',
    description: 'Earn 100 XP',
    icon: '💯',
    condition: (state) => state.xp >= 100,
  },
  {
    id: 'half_grand',
    name: 'Half Grand',
    description: 'Earn 500 XP',
    icon: '🏆',
    condition: (state) => state.xp >= 500,
  },
  {
    id: 'grand_master',
    name: 'Grand Master',
    description: 'Earn 1000 XP',
    icon: '👑',
    condition: (state) => state.xp >= 1000,
  },
  {
    id: 'exam_ace',
    name: 'Exam Ace',
    description: 'Score 90%+ on an exam',
    icon: '🎯',
    condition: (state) => {
      return state.examHistory.some((exam) => {
        const score = (exam.score / exam.totalQuestions) * 100;
        return score >= 90;
      });
    },
  },
  {
    id: 'all_topics',
    name: 'All Topics',
    description: 'Start all 20 chapters',
    icon: '🌟',
    condition: (state) => {
      const startedTopics = Object.keys(state.topicProgress).length;
      return startedTopics >= 20;
    },
  },
];

export default function Profile() {
  const { state, dispatch } = useGame();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Calculate stats
  const xpPerLevel = 100;
  const currentLevel = Math.floor(state.xp / xpPerLevel) + 1;

  const totalQuestionsAnswered = Object.values(state.topicProgress).reduce(
    (sum, progress) => sum + progress.questionsAnswered,
    0
  );

  const totalCorrectAnswers = Object.values(state.topicProgress).reduce(
    (sum, progress) => sum + progress.correctAnswers,
    0
  );

  const overallAccuracy =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrectAnswers / totalQuestionsAnswered) * 100)
      : 0;

  const examsCompleted = state.examHistory.length;

  const bestExamScore = useMemo(() => {
    if (state.examHistory.length === 0) return 0;
    const scores = state.examHistory.map((exam) =>
      Math.round((exam.score / exam.totalQuestions) * 100)
    );
    return Math.max(...scores);
  }, [state.examHistory]);

  // Determine earned badges
  const earnedBadges = useMemo(() => {
    return BADGE_DEFINITIONS.filter((badge) => badge.condition(state));
  }, [state]);

  const handleResetProgress = () => {
    if (showResetConfirm) {
      dispatch({ type: 'RESET_PROGRESS' });
      setShowResetConfirm(false);
    } else {
      setShowResetConfirm(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#131F24] text-white pb-20">
      {/* Header */}
      <div className="px-4 pt-6 pb-6 border-b border-gray-700/30">
        <h1 className="text-3xl font-bold mb-1">Profile</h1>
        <p className="text-gray-400">Your Series 7 learning stats</p>
      </div>

      {/* Profile Card */}
      <div className="px-4 py-6">
        <div className="bg-gradient-to-r from-[#1A2C34] to-[#1A2C34]/50 border border-[#58CC02]/20 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-4 mb-4">
            {/* Profile Avatar */}
            <div className="w-16 h-16 bg-[#58CC02] rounded-full flex items-center justify-center text-2xl font-bold text-black">
              M
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">Michael</h2>
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-xs text-gray-400">Level</p>
                  <p className="text-xl font-bold text-[#58CC02]">{currentLevel}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Total XP</p>
                  <p className="text-xl font-bold text-[#58CC02]">{state.xp}</p>
                </div>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-400">
                XP to next level
              </span>
              <span className="text-xs text-gray-400">
                {state.xp % xpPerLevel}/{xpPerLevel}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#58CC02] transition-all duration-500"
                style={{ width: `${((state.xp % xpPerLevel) / xpPerLevel) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <h3 className="text-lg font-bold mb-4">Statistics</h3>
        <div className="grid grid-cols-2 gap-3 mb-8">
          {/* Total XP */}
          <div className="bg-[#1A2C34] border border-gray-700/30 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Total XP</p>
            <p className="text-2xl font-bold text-[#58CC02]">{state.xp}</p>
          </div>

          {/* Current Streak */}
          <div className="bg-[#1A2C34] border border-gray-700/30 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Current Streak</p>
            <p className="text-2xl font-bold text-[#58CC02]">
              {state.streak}
              <span className="text-lg ml-1">🔥</span>
            </p>
          </div>

          {/* Questions Answered */}
          <div className="bg-[#1A2C34] border border-gray-700/30 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Questions</p>
            <p className="text-2xl font-bold text-[#58CC02]">
              {totalQuestionsAnswered}
            </p>
          </div>

          {/* Overall Accuracy */}
          <div className="bg-[#1A2C34] border border-gray-700/30 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Accuracy</p>
            <p className="text-2xl font-bold text-[#58CC02]">{overallAccuracy}%</p>
          </div>

          {/* Exams Completed */}
          <div className="bg-[#1A2C34] border border-gray-700/30 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Exams</p>
            <p className="text-2xl font-bold text-[#58CC02]">{examsCompleted}</p>
          </div>

          {/* Best Exam Score */}
          <div className="bg-[#1A2C34] border border-gray-700/30 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Best Exam</p>
            <p className="text-2xl font-bold text-[#58CC02]">
              {bestExamScore}%
            </p>
          </div>
        </div>

        {/* Badges Section */}
        <h3 className="text-lg font-bold mb-4">Badges ({earnedBadges.length}/8)</h3>
        <div className="grid grid-cols-2 gap-3 mb-8">
          {BADGE_DEFINITIONS.map((badge) => {
            const isEarned = earnedBadges.some((b) => b.id === badge.id);

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-lg border transition-all ${
                  isEarned
                    ? 'bg-[#1A2C34] border-[#58CC02]/40 hover:border-[#58CC02]'
                    : 'bg-gray-800/30 border-gray-700/30 opacity-60'
                }`}
              >
                <div className="flex flex-col items-center text-center gap-2">
                  <div
                    className={`text-4xl transition-all ${
                      isEarned ? '' : 'opacity-50 grayscale'
                    }`}
                  >
                    {isEarned ? badge.icon : '🔒'}
                  </div>
                  <h4 className="text-sm font-bold">{badge.name}</h4>
                  <p className="text-xs text-gray-400">{badge.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Topic Mastery Breakdown */}
        <h3 className="text-lg font-bold mb-4">Topic Mastery</h3>
        <div className="space-y-3 mb-8">
          {CHAPTERS.map((chapter) => {
            const progress = state.topicProgress[chapter.id];
            const level = progress?.level || 1;
            const completionPercentage = Math.min(100, (level / 5) * 100);

            return (
              <div key={chapter.id}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{chapter.icon}</span>
                    <span className="text-sm font-medium text-white truncate">
                      {chapter.title}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#58CC02]">
                    {level}/5
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#58CC02] transition-all duration-500"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Reset Progress Button */}
        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full bg-red-600/20 hover:bg-red-600/30 border border-red-600/30 text-red-400 font-semibold py-3 px-4 rounded-lg transition-all duration-200"
          >
            Reset Progress
          </button>
        ) : (
          <div className="bg-red-600/10 border border-red-600/30 rounded-lg p-4">
            <p className="text-sm text-white mb-4">
              Are you sure? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleResetProgress}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-all"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
