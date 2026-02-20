import { useMemo } from 'react';
import { useGame } from '../context/GameContext';

/**
 * Leitner box intervals (in days)
 * Box 1: daily review
 * Box 2: every 2 days
 * Box 3: every 4 days
 * Box 4: every 8 days
 * Box 5: every 16 days
 */
const BOX_INTERVALS = {
  1: 1,
  2: 2,
  3: 4,
  4: 8,
  5: 16,
};

function isCardDue(lastReviewedDate, currentBox) {
  if (!lastReviewedDate) {
    return true;
  }

  const lastReviewed = new Date(lastReviewedDate);
  const now = new Date();
  const daysPassed = Math.floor(
    (now - lastReviewed) / (1000 * 60 * 60 * 24)
  );

  const interval = BOX_INTERVALS[currentBox] || 1;
  return daysPassed >= interval;
}

/**
 * Hook for managing spaced repetition flashcards using Leitner system
 * @param {Array} flashcards - Array of flashcard objects
 * @returns {Object} - { dueCards, reviewCard }
 */
export function useSpacedRepetition(flashcards = []) {
  const { state, dispatch } = useGame();
  const { flashcardProgress } = state;

  // Compute due cards based on current date and progress
  const dueCards = useMemo(() => {
    if (!flashcards || flashcards.length === 0) {
      return [];
    }

    return flashcards
      .map((card) => {
        const progress = flashcardProgress[card.id] || {
          box: 1,
          lastReviewed: null,
        };

        const isDue = isCardDue(progress.lastReviewed, progress.box);

        return {
          ...card,
          box: progress.box,
          isDue,
        };
      })
      .filter((card) => card.isDue);
  }, [flashcards, flashcardProgress]);

  const reviewCard = (flashcardId, correct) => {
    dispatch({
      type: 'UPDATE_FLASHCARD',
      payload: {
        flashcardId,
        correct,
      },
    });
  };

  return {
    dueCards,
    reviewCard,
    getCardProgress: (flashcardId) => {
      return (
        flashcardProgress[flashcardId] || {
          box: 1,
          lastReviewed: null,
        }
      );
    },
    getTotalCards: () => flashcards.length,
    getBoxDistribution: () => {
      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

      flashcards.forEach((card) => {
        const progress = flashcardProgress[card.id] || {
          box: 1,
          lastReviewed: null,
        };
        distribution[progress.box]++;
      });

      return distribution;
    },
  };
}
