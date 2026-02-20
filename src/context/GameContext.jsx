import React, { createContext, useContext, useReducer, useEffect } from 'react';

const GameContext = createContext();

const STORAGE_KEY = 'series7_game_state';

const initialState = {
  xp: 0,
  hearts: 5,
  streak: 0,
  lastStudyDate: null,
  topicProgress: {},
  badges: [],
  flashcardProgress: {},
  examHistory: [],
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'ANSWER_QUESTION': {
      const { chapterId, correct } = action.payload;
      const currentProgress = state.topicProgress[chapterId] || {
        level: 1,
        questionsAnswered: 0,
        correctAnswers: 0,
        completedLevels: [],
      };

      const newProgress = {
        ...currentProgress,
        questionsAnswered: currentProgress.questionsAnswered + 1,
        correctAnswers: correct
          ? currentProgress.correctAnswers + 1
          : currentProgress.correctAnswers,
      };

      return {
        ...state,
        xp: state.xp + (correct ? 10 : 0),
        hearts: correct ? state.hearts : Math.max(0, state.hearts - 1),
        topicProgress: {
          ...state.topicProgress,
          [chapterId]: newProgress,
        },
      };
    }

    case 'COMPLETE_LESSON': {
      const { chapterId, score, total } = action.payload;
      const isPerfect = score === total;
      const bonusXP = isPerfect ? 50 : 0;

      return {
        ...state,
        xp: state.xp + bonusXP,
      };
    }

    case 'RECORD_STREAK': {
      const today = new Date().toISOString().split('T')[0];
      const lastStudy = state.lastStudyDate
        ? new Date(state.lastStudyDate).toISOString().split('T')[0]
        : null;

      // If last study was today, don't increment
      if (lastStudy === today) {
        return state;
      }

      // If last study was yesterday, increment streak
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const newStreak =
        lastStudy === yesterdayStr ? state.streak + 1 : 1;

      return {
        ...state,
        streak: newStreak,
        lastStudyDate: new Date().toISOString(),
      };
    }

    case 'REFILL_HEARTS': {
      return {
        ...state,
        hearts: 5,
      };
    }

    case 'UPDATE_FLASHCARD': {
      const { flashcardId, correct } = action.payload;
      const currentProgress = state.flashcardProgress[flashcardId] || {
        box: 1,
        lastReviewed: new Date().toISOString(),
      };

      const newBox = correct
        ? Math.min(5, currentProgress.box + 1)
        : 1;

      return {
        ...state,
        flashcardProgress: {
          ...state.flashcardProgress,
          [flashcardId]: {
            box: newBox,
            lastReviewed: new Date().toISOString(),
          },
        },
        xp: state.xp + (correct ? 5 : 0),
      };
    }

    case 'RECORD_EXAM': {
      const { score, totalQuestions, timeSpent } = action.payload;
      const newExamRecord = {
        date: new Date().toISOString(),
        score,
        totalQuestions,
        timeSpent,
      };

      return {
        ...state,
        examHistory: [...state.examHistory, newExamRecord],
        xp: state.xp + Math.floor((score / totalQuestions) * 100),
      };
    }

    case 'LEVEL_UP': {
      const { chapterId } = action.payload;
      const currentProgress = state.topicProgress[chapterId];

      if (
        !currentProgress ||
        currentProgress.questionsAnswered === 0
      ) {
        return state;
      }

      const correctRate =
        currentProgress.correctAnswers /
        currentProgress.questionsAnswered;

      if (correctRate >= 0.8 && currentProgress.level < 5) {
        return {
          ...state,
          xp: state.xp + 100,
          topicProgress: {
            ...state.topicProgress,
            [chapterId]: {
              ...currentProgress,
              level: currentProgress.level + 1,
              completedLevels: [
                ...currentProgress.completedLevels,
                currentProgress.level,
              ],
              questionsAnswered: 0,
              correctAnswers: 0,
            },
          },
        };
      }

      return state;
    }

    case 'EARN_BADGE': {
      const { badgeId } = action.payload;

      if (state.badges.includes(badgeId)) {
        return state;
      }

      return {
        ...state,
        badges: [...state.badges, badgeId],
        xp: state.xp + 50,
      };
    }

    case 'RESET_PROGRESS': {
      return initialState;
    }

    case 'LOAD_STATE': {
      return action.payload;
    }

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedState = localStorage.getItem(STORAGE_KEY);
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        dispatch({ type: 'LOAD_STATE', payload: parsedState });
      }
    } catch (error) {
      console.error('Failed to load game state from localStorage:', error);
    }
  }, []);

  // Save to localStorage on every state change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save game state to localStorage:', error);
    }
  }, [state]);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
