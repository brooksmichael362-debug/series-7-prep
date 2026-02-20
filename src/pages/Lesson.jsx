import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { CHAPTERS, questions } from '../data/questions';
import QuestionCard from '../components/QuestionCard';

export default function Lesson() {
  const navigate = useNavigate();
  const { chapterId: chapterIdStr } = useParams();
  const chapterId = Number(chapterIdStr);
  const { state, dispatch } = useGame();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [answered, setAnswered] = useState(false);
  const [lessonComplete, setLessonComplete] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [localHearts, setLocalHearts] = useState(state.hearts);
  const [xpEarned, setXpEarned] = useState(0);

  const chapter = CHAPTERS.find(c => c.id === chapterId);
  const currentLevel = state.topicProgress[chapterId]?.level || 1;

  // Build lesson questions: filter by chapter + difficulty, pick 5, shuffle
  const lessonQuestions = useMemo(() => {
    // Try to get questions at current level difficulty
    let pool = questions.filter(q => q.chapter === chapterId && q.difficulty <= currentLevel);
    if (pool.length === 0) {
      pool = questions.filter(q => q.chapter === chapterId);
    }
    // Shuffle
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5);
  }, [chapterId, currentLevel]);

  // Record streak on lesson start
  useEffect(() => {
    dispatch({ type: 'RECORD_STREAK' });
  }, []);

  const handleAnswer = ({ correct }) => {
    const newAnswers = [...answers, { correct }];
    setAnswers(newAnswers);
    setAnswered(true);

    dispatch({ type: 'ANSWER_QUESTION', payload: { chapterId, correct } });

    if (correct) {
      setXpEarned(prev => prev + 10);
    } else {
      const newHearts = localHearts - 1;
      setLocalHearts(newHearts);
      if (newHearts <= 0) {
        setOutOfHearts(true);
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < lessonQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setAnswered(false);
    } else {
      // Finish lesson
      const correctCount = [...answers].filter(a => a.correct).length;
      dispatch({
        type: 'COMPLETE_LESSON',
        payload: { chapterId, score: correctCount, total: lessonQuestions.length }
      });
      if (lessonQuestions.length > 0 && (correctCount / lessonQuestions.length) >= 0.8) {
        dispatch({ type: 'LEVEL_UP', payload: { chapterId } });
      }
      setLessonComplete(true);
    }
  };

  // Loading
  if (lessonQuestions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-400 text-lg">No questions available for this chapter yet.</p>
      </div>
    );
  }

  // Out of hearts
  if (outOfHearts) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <div className="text-6xl mb-4">💔</div>
        <h2 className="text-2xl font-bold text-white mb-3">Out of Hearts!</h2>
        <p className="text-gray-400 mb-8">Take a break and come back later when your hearts regenerate.</p>
        <button
          onClick={() => { dispatch({ type: 'REFILL_HEARTS' }); navigate('/learn'); }}
          className="bg-[#58CC02] text-[#131F24] font-bold py-3 px-8 rounded-xl text-lg"
        >
          Back to Topics
        </button>
      </div>
    );
  }

  // Lesson complete
  if (lessonComplete) {
    const correctCount = answers.filter(a => a.correct).length;
    const pct = Math.round((correctCount / lessonQuestions.length) * 100);
    const isPerfect = pct === 100;
    const leveledUp = pct >= 80;

    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <div className="text-6xl mb-4 bounce-in">{isPerfect ? '🌟' : pct >= 80 ? '🎉' : '👍'}</div>
        <h2 className="text-3xl font-bold text-white mb-2">
          {isPerfect ? 'Perfect!' : pct >= 80 ? 'Great Job!' : pct >= 60 ? 'Good Effort!' : 'Keep Practicing!'}
        </h2>
        <p className="text-gray-400 mb-6">{chapter?.title}</p>

        <div className="bg-[#1A2C34] rounded-2xl p-6 w-full max-w-sm mb-6">
          <div className="flex justify-between mb-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{correctCount}/{lessonQuestions.length}</p>
              <p className="text-sm text-gray-400">Correct</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#58CC02]">{pct}%</p>
              <p className="text-sm text-gray-400">Score</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#FFC800]">+{xpEarned}</p>
              <p className="text-sm text-gray-400">XP</p>
            </div>
          </div>
          {leveledUp && (
            <div className="border-t border-gray-600 pt-4 mt-2">
              <p className="text-[#58CC02] font-bold text-lg">⬆️ Level Up! Now Level {currentLevel + 1}</p>
            </div>
          )}
        </div>

        <div className="flex gap-3 w-full max-w-sm">
          <button
            onClick={() => navigate('/learn')}
            className="flex-1 bg-[#58CC02] text-[#131F24] font-bold py-3 rounded-xl text-lg"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  // Active lesson
  const question = lessonQuestions[currentIndex];
  const progress = ((currentIndex + 1) / lessonQuestions.length) * 100;

  return (
    <div className="flex flex-col min-h-[60vh]">
      {/* Lesson header */}
      <div className="px-4 py-3 bg-[#0F1719] border-b border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => navigate('/learn')} className="text-gray-400 hover:text-white text-sm">
            ✕ Close
          </button>
          <span className="text-white font-semibold text-sm">{chapter?.icon} {chapter?.title}</span>
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <span key={i} className="text-sm">{i < localHearts ? '❤️' : '🤍'}</span>
            ))}
          </div>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-gray-700 rounded-full h-2.5">
          <div
            className="bg-[#58CC02] h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-gray-500 text-xs mt-1">Question {currentIndex + 1} of {lessonQuestions.length}</p>
      </div>

      {/* Question */}
      <div className="flex-1 p-4 flex items-center justify-center">
        <div className="w-full max-w-lg slide-in" key={currentIndex}>
          <QuestionCard
            question={question}
            onAnswer={handleAnswer}
            showExplanation={true}
          />
          {answered && (
            <button
              onClick={handleNext}
              className="w-full mt-4 bg-[#58CC02] text-[#131F24] font-bold py-3 rounded-xl text-lg btn-press"
            >
              {currentIndex < lessonQuestions.length - 1 ? 'Next Question →' : 'See Results'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
