import React, { useState } from 'react';

export default function QuestionCard({ question, onAnswer, showExplanation = true }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  if (!question) {
    return (
      <div className="bg-[#1F2D33] rounded-2xl p-6 text-center text-gray-400">
        No question available
      </div>
    );
  }

  const handleMCClick = (index) => {
    if (isAnswered) return;
    setSelectedIndex(index);
    setIsAnswered(true);
    const isCorrect = index === question.correctAnswer;
    onAnswer({ selectedAnswer: index, correct: isCorrect, question });
  };

  const handleTFClick = (value) => {
    if (isAnswered) return;
    setSelectedIndex(value);
    setIsAnswered(true);
    const isCorrect = value === question.correctAnswer;
    onAnswer({ selectedAnswer: value, correct: isCorrect, question });
  };

  const handleContinue = () => {
    setSelectedIndex(null);
    setIsAnswered(false);
  };

  const isCorrect = question.type === 'mc'
    ? selectedIndex === question.correctAnswer
    : selectedIndex === question.correctAnswer;

  return (
    <div className="bg-[#1F2D33] rounded-2xl p-6 shadow-lg">
      {/* Question Text */}
      <div className="mb-6">
        <h2 className="text-white text-lg font-semibold leading-relaxed">
          {question.question}
        </h2>
      </div>

      {/* Multiple Choice */}
      {question.type === 'mc' && question.options && (
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => {
            const letter = String.fromCharCode(65 + index);
            const isSelected = selectedIndex === index;
            const isCorrectAnswer = index === question.correctAnswer;

            let cls = 'w-full text-left p-4 rounded-xl font-medium transition-all duration-300 flex items-center gap-3 border-2 ';
            if (!isAnswered) {
              cls += 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600 hover:border-gray-500 cursor-pointer';
            } else if (isSelected && isCorrect) {
              cls += 'bg-[#58CC02]/20 border-[#58CC02] text-[#58CC02]';
            } else if (isSelected && !isCorrect) {
              cls += 'bg-red-500/20 border-red-500 text-red-400';
            } else if (isCorrectAnswer) {
              cls += 'bg-[#58CC02]/20 border-[#58CC02] text-[#58CC02]';
            } else {
              cls += 'bg-gray-700 border-gray-600 text-gray-400 opacity-50';
            }

            return (
              <button key={index} onClick={() => handleMCClick(index)} disabled={isAnswered} className={cls}>
                <span className="font-bold text-lg w-6">{letter}</span>
                <span className="flex-1">{option}</span>
                {isAnswered && isCorrectAnswer && <span className="text-lg">✓</span>}
                {isAnswered && isSelected && !isCorrect && <span className="text-lg">✗</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* True/False */}
      {question.type === 'tf' && (
        <div className="flex gap-3 mb-6">
          {[true, false].map((value) => {
            const label = value ? 'True' : 'False';
            const isSelected = selectedIndex === value;
            const isCorrectAnswer = value === question.correctAnswer;

            let cls = 'flex-1 p-4 rounded-xl font-semibold transition-all duration-300 border-2 text-center ';
            if (!isAnswered) {
              cls += 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600 hover:border-gray-500 cursor-pointer';
            } else if (isSelected && isCorrect) {
              cls += 'bg-[#58CC02]/20 border-[#58CC02] text-[#58CC02]';
            } else if (isSelected && !isCorrect) {
              cls += 'bg-red-500/20 border-red-500 text-red-400';
            } else if (isCorrectAnswer) {
              cls += 'bg-[#58CC02]/20 border-[#58CC02] text-[#58CC02]';
            } else {
              cls += 'bg-gray-700 border-gray-600 text-gray-400 opacity-50';
            }

            return (
              <button key={label} onClick={() => handleTFClick(value)} disabled={isAnswered} className={cls}>
                {label}
                {isAnswered && isCorrectAnswer && <span className="ml-2">✓</span>}
                {isAnswered && isSelected && !isCorrect && <span className="ml-2">✗</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation */}
      {isAnswered && showExplanation && question.explanation && (
        <div className={`mb-6 p-4 rounded-lg border-l-4 ${
          isCorrect
            ? 'bg-[#58CC02]/10 border-l-[#58CC02] text-green-200'
            : 'bg-red-500/10 border-l-red-500 text-red-200'
        }`}>
          <p className="text-sm font-medium mb-1">{isCorrect ? '✓ Correct!' : '✗ Incorrect'}</p>
          <p className="text-sm">{question.explanation}</p>
        </div>
      )}

      {/* Continue Button */}
      {isAnswered && (
        <button
          onClick={handleContinue}
          className="w-full bg-[#58CC02] hover:bg-[#4CAA00] text-[#131F24] font-bold py-3 rounded-lg transition-all duration-200 active:scale-95"
        >
          Continue
        </button>
      )}
    </div>
  );
}
