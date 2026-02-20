import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { CHAPTERS, questions } from '../data/questions';
import QuestionCard from '../components/QuestionCard';

export default function Exam() {
  const navigate = useNavigate();
  const { dispatch } = useGame();

  const [mode, setMode] = useState('select');
  const [examType, setExamType] = useState(null);
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);
  const answersRef = useRef([]);

  const handleStartExam = (type) => {
    setExamType(type);
    const count = type === 'quick' ? 25 : 50;
    const mins = type === 'quick' ? 25 : 50;
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setExamQuestions(shuffled.slice(0, count));
    setTimeLeft(mins * 60);
    startTimeRef.current = Date.now();
    setCurrentIndex(0);
    setAnswers([]);
    answersRef.current = [];
    setMode('exam');
  };

  // Timer
  useEffect(() => {
    if (mode !== 'exam' || timeLeft === null) return;
    if (timeLeft <= 0) { finishExam(); return; }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [mode, timeLeft]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const handleAnswer = ({ correct }) => {
    const newEntry = { questionIndex: currentIndex, correct, chapterId: examQuestions[currentIndex].chapter };
    const updated = [...answersRef.current, newEntry];
    answersRef.current = updated;
    setAnswers(updated);

    if (currentIndex < examQuestions.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      finishExam(updated);
    }
  };

  const finishExam = (finalAnswers) => {
    clearTimeout(timerRef.current);
    const ans = finalAnswers || answersRef.current;
    const spentTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const score = ans.filter(a => a.correct).length;
    dispatch({
      type: 'RECORD_EXAM',
      payload: { score, totalQuestions: examQuestions.length, timeSpent: spentTime }
    });
    setMode('results');
  };

  // Select screen
  if (mode === 'select') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6">
        <h1 className="text-3xl font-bold text-white mb-2">Practice Exam</h1>
        <p className="text-gray-400 mb-8">Test yourself under real conditions</p>

        <div className="w-full max-w-sm space-y-4">
          <button
            onClick={() => handleStartExam('quick')}
            className="w-full bg-[#1A2C34] border-2 border-[#58CC02] rounded-xl p-6 hover:scale-[1.02] transition text-left"
          >
            <p className="font-bold text-lg text-white mb-1">Quick Quiz</p>
            <p className="text-gray-400 text-sm">25 Questions — 25 Minutes</p>
            <p className="text-[#58CC02] text-xs mt-2">Good for quick review</p>
          </button>

          <button
            onClick={() => handleStartExam('full')}
            className="w-full bg-[#1A2C34] border-2 border-gray-600 rounded-xl p-6 hover:scale-[1.02] transition text-left"
          >
            <p className="font-bold text-lg text-white mb-1">Full Exam</p>
            <p className="text-gray-400 text-sm">50 Questions — 50 Minutes</p>
            <p className="text-[#58CC02] text-xs mt-2">Simulates real exam length</p>
          </button>
        </div>

        <button onClick={() => navigate('/')} className="text-gray-500 mt-6 hover:text-white transition">Cancel</button>
      </div>
    );
  }

  // Results screen
  if (mode === 'results') {
    const correctCount = answers.filter(a => a.correct).length;
    const pct = Math.round((correctCount / examQuestions.length) * 100);
    const passed = pct >= 72;
    const spentTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const spentMin = Math.floor(spentTime / 60);
    const spentSec = spentTime % 60;

    // Chapter breakdown
    const breakdown = {};
    examQuestions.forEach((q, i) => {
      if (!breakdown[q.chapter]) breakdown[q.chapter] = { correct: 0, total: 0 };
      breakdown[q.chapter].total++;
      if (answers[i]?.correct) breakdown[q.chapter].correct++;
    });

    return (
      <div className="p-4 pb-24 max-w-lg mx-auto">
        {/* Score header */}
        <div className="text-center mb-8 pt-4">
          <div className="text-6xl mb-4 bounce-in">{passed ? '🎉' : '📊'}</div>
          <h2 className={`text-3xl font-bold mb-1 ${passed ? 'text-[#58CC02]' : 'text-red-400'}`}>
            {passed ? 'Passed!' : 'Not Yet'}
          </h2>
          <p className="text-gray-400 text-sm">72% needed to pass the real Series 7</p>
        </div>

        {/* Score card */}
        <div className="bg-[#1A2C34] rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{correctCount}</p>
              <p className="text-xs text-gray-400">of {examQuestions.length}</p>
            </div>
            <div className="text-center">
              <p className={`text-3xl font-bold ${passed ? 'text-[#58CC02]' : 'text-red-400'}`}>{pct}%</p>
              <p className="text-xs text-gray-400">Score</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{spentMin}:{spentSec.toString().padStart(2, '0')}</p>
              <p className="text-xs text-gray-400">Time</p>
            </div>
          </div>
        </div>

        {/* Chapter breakdown */}
        <div className="bg-[#1A2C34] rounded-2xl p-6 mb-6">
          <h3 className="text-white font-bold mb-4">By Topic</h3>
          <div className="space-y-3">
            {Object.entries(breakdown).map(([chId, data]) => {
              const ch = CHAPTERS.find(c => c.id === Number(chId));
              const topicPct = Math.round((data.correct / data.total) * 100);
              return (
                <div key={chId}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{ch?.icon} {ch?.title}</span>
                    <span className="text-white font-bold">{data.correct}/{data.total}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-700 rounded-full">
                    <div
                      className={`h-2 rounded-full transition-all ${topicPct >= 72 ? 'bg-[#58CC02]' : 'bg-red-500'}`}
                      style={{ width: `${topicPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full bg-[#58CC02] text-[#131F24] font-bold py-3 rounded-xl text-lg"
        >
          Back to Home
        </button>
      </div>
    );
  }

  // Active exam
  const question = examQuestions[currentIndex];
  const progress = ((currentIndex + 1) / examQuestions.length) * 100;

  return (
    <div className="flex flex-col min-h-[60vh]">
      {/* Exam header */}
      <div className="px-4 py-3 bg-[#0F1719] border-b border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-400 text-xs font-bold uppercase">
            {examType === 'quick' ? 'Quick Quiz' : 'Full Exam'}
          </span>
          <span className={`text-lg font-bold ${timeLeft <= 300 ? 'text-red-500' : 'text-[#58CC02]'}`}>
            ⏱ {formatTime(timeLeft)}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div className="bg-[#58CC02] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-gray-500 text-xs mt-1">Question {currentIndex + 1} of {examQuestions.length}</p>
      </div>

      {/* Question — key forces remount/reset on each question */}
      <div className="flex-1 p-4 flex items-center justify-center">
        <div className="w-full max-w-lg">
          <QuestionCard
            key={question.id}
            question={question}
            onAnswer={handleAnswer}
            showExplanation={false}
          />
        </div>
      </div>
    </div>
  );
}
