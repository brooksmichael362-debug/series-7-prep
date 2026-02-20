import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { CHAPTERS, flashcards } from '../data/questions';
import { useSpacedRepetition } from '../hooks/useSpacedRepetition';

const Flashcards = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useGame();
  const { dueCards, reviewCard, getBoxDistribution } = useSpacedRepetition();

  const [mode, setMode] = useState('start'); // 'start', 'study', 'complete'
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [studyCards, setStudyCards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [reviewedCards, setReviewedCards] = useState([]);

  // Filter due cards by chapter if selected
  const filteredDueCards = selectedChapter
    ? dueCards.filter(cardId => {
        const card = flashcards.find(f => f.id === cardId);
        return card?.chapter === selectedChapter;
      })
    : dueCards;

  const handleStartStudy = (chapterId = null) => {
    setSelectedChapter(chapterId);

    if (chapterId) {
      // Study new cards from this chapter
      const newCards = flashcards.filter(f => f.chapter === chapterId && !dueCards.includes(f.id));
      setStudyCards(newCards.slice(0, 10)); // Limit to 10 new cards
    } else {
      // Study all due cards
      const cardsToStudy = filteredDueCards.map(cardId =>
        flashcards.find(f => f.id === cardId)
      );
      setStudyCards(cardsToStudy);
    }

    setCurrentCardIndex(0);
    setIsFlipped(false);
    setCorrect(0);
    setIncorrect(0);
    setReviewedCards([]);
    setMode('study');
  };

  const handleCardResponse = (wasCorrect) => {
    const currentCard = studyCards[currentCardIndex];

    // Track the card review
    setReviewedCards([...reviewedCards, currentCard.id]);

    // Update spaced repetition if it's a due card
    if (dueCards.includes(currentCard.id)) {
      reviewCard(currentCard.id, wasCorrect);
      dispatch({
        type: 'UPDATE_FLASHCARD',
        payload: { flashcardId: currentCard.id, correct: wasCorrect }
      });
    }

    // Track stats
    if (wasCorrect) {
      setCorrect(correct + 1);
    } else {
      setIncorrect(incorrect + 1);
    }

    // Move to next card or finish
    if (currentCardIndex < studyCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    } else {
      setMode('complete');
    }
  };

  const boxDistribution = getBoxDistribution();
  const totalDue = filteredDueCards.length;

  // Start screen
  if (mode === 'start') {
    return (
      <div className="min-h-screen bg-[#131F24] flex flex-col">
        <div className="bg-[#0F1719] px-4 py-4 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="text-gray-400 hover:text-white transition"
            >
              ← Back
            </button>
            <h1 className="text-white font-bold text-lg">Flashcards</h1>
            <div className="w-6" />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-4 pb-8">
          <div className="w-full max-w-md">
            {/* No cards due section */}
            {totalDue === 0 ? (
              <div className="text-center mb-8">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-white mb-2">All Caught Up!</h2>
                <p className="text-gray-400 mb-8">
                  You've reviewed all your due cards. Choose a chapter to study new cards.
                </p>

                <div className="space-y-3">
                  {CHAPTERS.map(chapter => (
                    <button
                      key={chapter.id}
                      onClick={() => handleStartStudy(chapter.id)}
                      className="w-full bg-[#1A2C34] border border-gray-700 rounded-lg p-4 hover:border-[#58CC02] transition text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{chapter.icon}</span>
                        <div>
                          <p className="text-white font-bold">{chapter.title}</p>
                          <p className="text-gray-400 text-sm">Study new flashcards</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Cards due section */}
                <div className="text-center mb-8">
                  <div className="text-5xl mb-4">📚</div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {totalDue} {totalDue === 1 ? 'Card' : 'Cards'} Due
                  </h2>
                  <p className="text-gray-400 text-sm mb-6">
                    Review them to maintain your streaks
                  </p>

                  <button
                    onClick={() => handleStartStudy()}
                    className="w-full bg-[#58CC02] text-black font-bold py-3 rounded-lg hover:bg-opacity-90 transition mb-4"
                  >
                    Start Review
                  </button>
                </div>

                {/* Box distribution chart */}
                <div className="bg-[#1A2C34] rounded-lg p-6 mb-6">
                  <h3 className="text-white font-bold mb-4">Card Distribution</h3>

                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map(box => {
                      const count = boxDistribution[box] || 0;
                      const maxWidth = Math.max(...Object.values(boxDistribution), 1);
                      const percentage = (count / maxWidth) * 100;

                      return (
                        <div key={box}>
                          <div className="flex justify-between items-center mb-1">
                            <p className="text-gray-400 text-sm">Box {box}</p>
                            <p className="text-white text-sm font-bold">{count}</p>
                          </div>

                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <div
                              className="bg-[#58CC02] h-2 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Chapter filter */}
                <div className="bg-[#1A2C34] rounded-lg p-4 mb-6">
                  <p className="text-gray-400 text-sm mb-3">Filter by chapter</p>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setSelectedChapter(null);
                        handleStartStudy();
                      }}
                      className="w-full text-left px-3 py-2 rounded bg-[#58CC02] text-black font-bold text-sm"
                    >
                      All Chapters
                    </button>

                    {CHAPTERS.map(chapter => {
                      const chapterDue = dueCards.filter(cardId => {
                        const card = flashcards.find(f => f.id === cardId);
                        return card?.chapter === chapter.id;
                      }).length;

                      return (
                        <button
                          key={chapter.id}
                          onClick={() => {
                            setSelectedChapter(chapter.id);
                            const chapterCards = dueCards
                              .map(cardId => flashcards.find(f => f.id === cardId))
                              .filter(card => card?.chapter === chapter.id);
                            setStudyCards(chapterCards);
                            setCurrentCardIndex(0);
                            setIsFlipped(false);
                            setCorrect(0);
                            setIncorrect(0);
                            setReviewedCards([]);
                            setMode('study');
                          }}
                          className="w-full text-left px-3 py-2 rounded bg-gray-800 text-gray-300 hover:bg-gray-700 transition text-sm"
                        >
                          {chapter.title} ({chapterDue})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Study mode
  if (mode === 'study' && studyCards.length > 0) {
    const currentCard = studyCards[currentCardIndex];
    const chapter = CHAPTERS.find(c => c.id === currentCard.chapter);
    const progress = currentCardIndex + 1;

    return (
      <div className="min-h-screen bg-[#131F24] flex flex-col">
        {/* Header */}
        <div className="bg-[#0F1719] px-4 py-4 border-b border-gray-800 sticky top-0 z-10">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setMode('start')}
              className="text-gray-400 hover:text-white transition"
            >
              ← Back
            </button>
            <p className="text-gray-400 text-sm font-bold">
              {progress} / {studyCards.length}
            </p>
            <div className="w-6" />
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-[#58CC02] h-2 rounded-full transition-all duration-300"
              style={{ width: `${(progress / studyCards.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Card content */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-lg">
            {/* Card info */}
            <div className="text-center mb-4">
              <p className="text-gray-400 text-sm">{chapter?.title}</p>
            </div>

            {/* Flashcard with flip animation */}
            <div
              className="relative w-full h-64 cursor-pointer perspective mb-8"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 transform ${
                  isFlipped ? 'rotateY-180' : ''
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                }}
              >
                {/* Front */}
                <div
                  className="absolute w-full h-full bg-[#1A2C34] border-2 border-[#58CC02] rounded-lg p-6 flex flex-col items-center justify-center"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden'
                  }}
                >
                  <p className="text-gray-400 text-sm mb-4 uppercase">Term</p>
                  <p className="text-2xl font-bold text-white text-center">
                    {currentCard.term}
                  </p>
                  <p className="text-gray-500 text-xs mt-6">Click to reveal</p>
                </div>

                {/* Back */}
                <div
                  className="absolute w-full h-full bg-[#1A2C34] border-2 border-[#58CC02] rounded-lg p-6 flex flex-col items-center justify-center"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)'
                  }}
                >
                  <p className="text-gray-400 text-sm mb-4 uppercase">Definition</p>
                  <p className="text-lg text-white text-center">
                    {currentCard.definition}
                  </p>
                </div>
              </div>
            </div>

            {/* Buttons - show after flip */}
            {isFlipped && (
              <div className="flex gap-3 animate-fadeIn">
                <button
                  onClick={() => handleCardResponse(false)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition"
                >
                  Missed It ✗
                </button>

                <button
                  onClick={() => handleCardResponse(true)}
                  className="flex-1 bg-[#58CC02] hover:bg-opacity-90 text-black font-bold py-3 rounded-lg transition"
                >
                  Got It ✓
                </button>
              </div>
            )}

            {/* Stats */}
            <div className="flex justify-center gap-8 mt-8">
              <div className="text-center">
                <p className="text-gray-400 text-sm">Correct</p>
                <p className="text-2xl font-bold text-[#58CC02]">{correct}</p>
              </div>

              <div className="text-center">
                <p className="text-gray-400 text-sm">Incorrect</p>
                <p className="text-2xl font-bold text-red-500">{incorrect}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Complete screen
  if (mode === 'complete') {
    const total = correct + incorrect;
    const percentage = total > 0 ? (correct / total) * 100 : 0;

    return (
      <div className="min-h-screen bg-[#131F24] flex flex-col items-center justify-center p-4 pb-8">
        <div className="text-center max-w-sm w-full">
          <div className="mb-6">
            {percentage === 100 ? (
              <div className="text-6xl animate-bounce">🌟</div>
            ) : (
              <div className="text-5xl">✓</div>
            )}
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Review Complete!</h2>

          <div className="bg-[#1A2C34] rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center">
                <p className="text-gray-400 text-sm mb-2">Correct</p>
                <p className="text-3xl font-bold text-[#58CC02]">{correct}</p>
              </div>

              <div className="text-center">
                <p className="text-gray-400 text-sm mb-2">Incorrect</p>
                <p className="text-3xl font-bold text-red-500">{incorrect}</p>
              </div>
            </div>

            <div className="border-t border-gray-600 pt-6">
              <p className="text-gray-400 text-sm mb-2">Accuracy</p>
              <p className={`text-2xl font-bold ${percentage >= 80 ? 'text-[#58CC02]' : 'text-white'}`}>
                {Math.round(percentage)}%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setMode('start')}
              className="w-full bg-[#58CC02] text-black font-bold py-3 rounded-lg hover:bg-opacity-90 transition"
            >
              Continue
            </button>

            <button
              onClick={() => navigate('/')}
              className="w-full text-gray-400 hover:text-white transition py-2"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Flashcards;
