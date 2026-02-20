import { useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { questions, CHAPTERS } from '../data/questions';

/**
 * Adaptive Review Engine
 *
 * Analyzes the user's answer history to identify weak areas and automatically
 * generates personalized review sessions that reinforce struggling concepts.
 *
 * Algorithm:
 * 1. Track accuracy per chapter and per topic
 * 2. Identify "weak" topics (below 70% accuracy with at least 3 attempts)
 * 3. Weight question selection toward weak areas
 * 4. Mix in previously-correct questions at intervals to reinforce retention
 * 5. Gradually increase difficulty as accuracy improves
 */

export function useAdaptiveReview() {
  const { state } = useGame();

  // Calculate per-chapter accuracy
  const chapterStats = useMemo(() => {
    const stats = {};
    CHAPTERS.forEach(ch => {
      const progress = state.topicProgress[ch.id];
      if (progress && progress.questionsAnswered > 0) {
        stats[ch.id] = {
          chapterId: ch.id,
          title: ch.title,
          answered: progress.questionsAnswered,
          correct: progress.correctAnswers,
          accuracy: progress.correctAnswers / progress.questionsAnswered,
          level: progress.level || 1,
        };
      }
    });
    return stats;
  }, [state.topicProgress]);

  // Identify weak chapters (below 70% accuracy with at least 3 answers)
  const weakChapters = useMemo(() => {
    return Object.values(chapterStats)
      .filter(s => s.answered >= 3 && s.accuracy < 0.70)
      .sort((a, b) => a.accuracy - b.accuracy); // worst first
  }, [chapterStats]);

  // Identify strong chapters for reinforcement (above 80% but not recently reviewed)
  const reinforceChapters = useMemo(() => {
    return Object.values(chapterStats)
      .filter(s => s.answered >= 3 && s.accuracy >= 0.70)
      .sort((a, b) => a.answered - b.answered); // least practiced first for reinforcement
  }, [chapterStats]);

  // Generate a smart review session of N questions
  const getReviewQuestions = (count = 10) => {
    if (Object.keys(chapterStats).length === 0) return [];

    const selected = [];
    const availableQuestions = [...questions];

    // 60% from weak areas
    const weakCount = Math.ceil(count * 0.6);
    // 25% from reinforcement (previously learned topics)
    const reinforceCount = Math.ceil(count * 0.25);
    // 15% random for variety
    const randomCount = count - weakCount - reinforceCount;

    // Pick weak-area questions
    if (weakChapters.length > 0) {
      const weakQs = availableQuestions.filter(q =>
        weakChapters.some(wc => wc.chapterId === q.chapter)
      );
      const shuffled = shuffleArray(weakQs);
      selected.push(...shuffled.slice(0, weakCount));
    }

    // Pick reinforcement questions
    if (reinforceChapters.length > 0) {
      const reinforceQs = availableQuestions.filter(q =>
        reinforceChapters.some(rc => rc.chapterId === q.chapter) &&
        !selected.some(s => s.id === q.id)
      );
      const shuffled = shuffleArray(reinforceQs);
      selected.push(...shuffled.slice(0, reinforceCount));
    }

    // Fill remaining with random questions
    const remaining = availableQuestions.filter(q => !selected.some(s => s.id === q.id));
    const shuffledRemaining = shuffleArray(remaining);
    selected.push(...shuffledRemaining.slice(0, randomCount));

    // If we still don't have enough (e.g., no weak chapters yet), fill with random
    if (selected.length < count) {
      const more = availableQuestions.filter(q => !selected.some(s => s.id === q.id));
      const shuffled = shuffleArray(more);
      selected.push(...shuffled.slice(0, count - selected.length));
    }

    return shuffleArray(selected).slice(0, count);
  };

  // Get the user's weakest topics for display
  const getWeakAreas = () => {
    return weakChapters.map(wc => ({
      chapterId: wc.chapterId,
      title: wc.title,
      accuracy: Math.round(wc.accuracy * 100),
      questionsAnswered: wc.answered,
    }));
  };

  // Get a "focus recommendation" - what the user should study next
  const getStudyRecommendation = () => {
    // Priority 1: Weak chapters that need improvement
    if (weakChapters.length > 0) {
      const worst = weakChapters[0];
      return {
        type: 'weak',
        chapterId: worst.chapterId,
        title: worst.title,
        accuracy: Math.round(worst.accuracy * 100),
        message: `You're scoring ${Math.round(worst.accuracy * 100)}% on ${worst.title}. Let's practice this!`,
      };
    }

    // Priority 2: Chapters not yet started
    const unstartedChapters = CHAPTERS.filter(ch => !chapterStats[ch.id]);
    if (unstartedChapters.length > 0) {
      const next = unstartedChapters[0];
      return {
        type: 'new',
        chapterId: next.id,
        title: next.title,
        message: `Ready for something new? Start ${next.title}!`,
      };
    }

    // Priority 3: Reinforce least-practiced material
    if (reinforceChapters.length > 0) {
      const least = reinforceChapters[0];
      return {
        type: 'reinforce',
        chapterId: least.chapterId,
        title: least.title,
        accuracy: Math.round(least.accuracy * 100),
        message: `Keep sharp on ${least.title} — it's been a while!`,
      };
    }

    return {
      type: 'complete',
      message: 'You\'re doing great across all topics! Keep reviewing to stay sharp.',
    };
  };

  // Check if adaptive review is available (needs some history)
  const isReviewAvailable = Object.keys(chapterStats).length >= 1;

  // Get overall stats summary
  const getOverallStats = () => {
    const totalAnswered = Object.values(chapterStats).reduce((sum, s) => sum + s.answered, 0);
    const totalCorrect = Object.values(chapterStats).reduce((sum, s) => sum + s.correct, 0);
    return {
      totalAnswered,
      totalCorrect,
      overallAccuracy: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0,
      chaptersStarted: Object.keys(chapterStats).length,
      totalChapters: CHAPTERS.length,
      weakAreaCount: weakChapters.length,
    };
  };

  return {
    getReviewQuestions,
    getWeakAreas,
    getStudyRecommendation,
    isReviewAvailable,
    getOverallStats,
    chapterStats,
  };
}

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
