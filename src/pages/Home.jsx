import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { CHAPTERS } from '../data/questions';
import StreakBadge from '../components/StreakBadge';
import XPBar from '../components/XPBar';
import HeartDisplay from '../components/HeartDisplay';

export default function Home() {
  const { state, dispatch } = useGame();
  const navigate = useNavigate();

  // Record a streak when the page loads (once per day)
  useEffect(() => {
    dispatch({ type: 'RECORD_STREAK' });
  }, [dispatch]);

  // Calculate total stats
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

  // Find next incomplete topic
  const nextIncompleteChapter = CHAPTERS.find((chapter) => {
    const progress = state.topicProgress[chapter.id];
    return !progress || progress.level < 5;
  });

  const handleContinueLearning = () => {
    if (nextIncompleteChapter) {
      navigate(`/lesson/${nextIncompleteChapter.id}`);
    } else {
      navigate('/learn');
    }
  };

  return (
    <div className="min-h-screen bg-[#131F24] text-white pb-20">
      {/* Welcome Section */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-3xl font-bold mb-1">Welcome back, Michael!</h1>
        <p className="text-gray-400">Keep up the momentum with your studies</p>
      </div>

      {/* Streak Badge */}
      <div className="px-4 mb-6">
        <StreakBadge streak={state.streak} />
      </div>

      {/* XP Progress Bar */}
      <div className="px-4 mb-6">
        <XPBar xp={state.xp} />
      </div>

      {/* Heart Display */}
      <div className="px-4 mb-8 flex items-center gap-3 bg-[#1A2C34] p-4 rounded-lg">
        <span className="text-sm font-medium text-gray-300">Health:</span>
        <HeartDisplay hearts={state.hearts} />
      </div>

      {/* Quick Stats Cards */}
      <div className="px-4 mb-8">
        <h2 className="text-lg font-bold mb-4">Your Stats</h2>
        <div className="grid grid-cols-3 gap-3">
          {/* Questions Answered */}
          <div className="bg-[#1A2C34] p-4 rounded-lg border border-gray-700/30 hover:border-[#58CC02]/30 transition-all">
            <div className="text-2xl font-bold text-[#58CC02] mb-1">
              {totalQuestionsAnswered}
            </div>
            <div className="text-xs text-gray-400">Questions</div>
          </div>

          {/* Accuracy */}
          <div className="bg-[#1A2C34] p-4 rounded-lg border border-gray-700/30 hover:border-[#58CC02]/30 transition-all">
            <div className="text-2xl font-bold text-[#58CC02] mb-1">
              {overallAccuracy}%
            </div>
            <div className="text-xs text-gray-400">Accuracy</div>
          </div>

          {/* Exams Taken */}
          <div className="bg-[#1A2C34] p-4 rounded-lg border border-gray-700/30 hover:border-[#58CC02]/30 transition-all">
            <div className="text-2xl font-bold text-[#58CC02] mb-1">
              {examsCompleted}
            </div>
            <div className="text-xs text-gray-400">Exams</div>
          </div>
        </div>
      </div>

      {/* Continue Learning Button */}
      <div className="px-4 mb-8">
        <button
          onClick={handleContinueLearning}
          className="w-full bg-[#58CC02] hover:bg-[#4db502] text-black font-bold py-3 px-4 rounded-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
        >
          <span>Continue Learning</span>
          <span>→</span>
        </button>
      </div>

      {/* Suggested Next Section */}
      {nextIncompleteChapter && (
        <div className="px-4">
          <h2 className="text-lg font-bold mb-4">Suggested Next</h2>
          <div className="bg-[#1A2C34] border border-[#58CC02]/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-3xl">{nextIncompleteChapter.icon}</span>
              <div className="flex-1">
                <h3 className="font-bold text-white mb-1">
                  {nextIncompleteChapter.title}
                </h3>
                <p className="text-sm text-gray-400 mb-3">
                  {nextIncompleteChapter.description}
                </p>
                <div className="flex items-center gap-2 text-xs text-[#58CC02]">
                  <span className="inline-block w-2 h-2 bg-[#58CC02] rounded-full"></span>
                  Available to start
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
