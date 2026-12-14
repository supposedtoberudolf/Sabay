import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DAY_SCHEDULE,
  INITIAL_BLOCKS,
  INITIAL_LESSONS,
  INITIAL_POSTS,
  INITIAL_TRAINING_SESSIONS,
  STEM_PROBLEMS,
} from '../data/seedData';
import {
  DayConfig,
  DayId,
  FILIPINO_PSEUDONYMS,
  HintAuthorRole,
  HypothesisMetrics,
  Lesson,
  MicroBlock,
  ProblemId,
  ProblemSession,
  StemProblem,
  StuckPost,
  Subject,
  ThemeMode,
  ViewId,
} from '../types/sabay';

const STATE_STORAGE_KEY = 'sabay_state_v1';
const THEME_STORAGE_KEY = 'sabay_theme_v1';

interface PersistedSabayState {
  posts: StuckPost[];
  lessons: Lesson[];
  blocks: MicroBlock[];
  trainingSessions: Record<ProblemId, ProblemSession>;
  archivedAttemptsCount: number;
}

interface AddPostInput {
  subject: Subject;
  stuckStep: string;
  attempt: string;
  fromTrainingWheels?: boolean;
}

interface SabayContextValue {
  activeView: ViewId;
  setActiveView: (view: ViewId) => void;
  highlightedPostId: string | null;
  setHighlightedPostId: (id: string | null) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  posts: StuckPost[];
  addPost: (input: AddPostInput) => StuckPost;
  toggleUpvote: (postId: string) => void;
  addHint: (postId: string, text: string, role?: HintAuthorRole) => void;
  toggleClaimSlot: (postId: string) => void;
  daySchedule: DayConfig[];
  lessons: Lesson[];
  blocks: MicroBlock[];
  addLesson: (title: string, dueDay: DayId) => void;
  toggleBlock: (blockId: string) => void;
  moveBlockToSaturday: (fromDay: DayId) => void;
  removeLesson: (lessonId: string) => void;
  stemProblems: StemProblem[];
  trainingSessions: Record<ProblemId, ProblemSession>;
  submitTrainingAttempt: (problemId: ProblemId, attemptText: string) => void;
  flagProblemForStuckBoard: (problemId: ProblemId) => string;
  resetProblemSession: (problemId: ProblemId) => void;
  metrics: HypothesisMetrics;
  ledgerBaselineMetrics: HypothesisMetrics;
  markLedgerMetricsSeen: (seen: HypothesisMetrics) => void;
  resetDemoData: () => void;
}

const SabayContext = createContext<SabayContextValue | undefined>(undefined);

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getDefaultPersistedState(): PersistedSabayState {
  return {
    posts: INITIAL_POSTS,
    lessons: INITIAL_LESSONS,
    blocks: INITIAL_BLOCKS,
    trainingSessions: {
      'chem-co2': { attempts: [], flaggedPostId: null },
      'calc-ibp': { attempts: [], flaggedPostId: null },
      'thermo-water': { attempts: [], flaggedPostId: null },
    },
    archivedAttemptsCount: 0,
  };
}

function loadPersistedState(): PersistedSabayState {
  const fallback = getDefaultPersistedState();
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedSabayState>;
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : fallback.posts,
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : fallback.lessons,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : fallback.blocks,
      trainingSessions: parsed.trainingSessions
        ? {
            'chem-co2':
              parsed.trainingSessions['chem-co2'] ?? INITIAL_TRAINING_SESSIONS['chem-co2'],
            'calc-ibp':
              parsed.trainingSessions['calc-ibp'] ?? INITIAL_TRAINING_SESSIONS['calc-ibp'],
            'thermo-water':
              parsed.trainingSessions['thermo-water'] ?? INITIAL_TRAINING_SESSIONS['thermo-water'],
          }
        : fallback.trainingSessions,
      archivedAttemptsCount:
        typeof parsed.archivedAttemptsCount === 'number' ? parsed.archivedAttemptsCount : 0,
    };
  } catch {
    return fallback;
  }
}

function formatNowTimestamp(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function SabayProvider({ children }: { children: React.ReactNode }) {
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [highlightedPostId, setHighlightedPostId] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [state, setState] = useState<PersistedSabayState>(loadPersistedState);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [state]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addPost = ({
    subject,
    stuckStep,
    attempt,
    fromTrainingWheels,
  }: AddPostInput): StuckPost => {
    const pseudonym =
      FILIPINO_PSEUDONYMS[state.posts.length % FILIPINO_PSEUDONYMS.length];
    const newPost: StuckPost = {
      id: createId('post'),
      subject,
      pseudonym,
      stuckStep: stuckStep.trim(),
      attempt: attempt.trim(),
      timestamp: formatNowTimestamp(),
      upvotes: 1,
      upvotedByMe: true,
      hints: [],
      slotClaimed: false,
      ...(fromTrainingWheels ? { fromTrainingWheels: true } : {}),
    };

    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));

    return newPost;
  };

  const toggleUpvote = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const nextUpvoted = !post.upvotedByMe;
        return {
          ...post,
          upvotedByMe: nextUpvoted,
          upvotes: nextUpvoted ? post.upvotes + 1 : Math.max(0, post.upvotes - 1),
        };
      }),
    }));
  };

  const addHint = (postId: string, text: string, role: HintAuthorRole = 'Classmate') => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          hints: [
            ...post.hints,
            {
              id: createId('hint'),
              role,
              text: trimmed,
              timestamp: formatNowTimestamp(),
            },
          ],
        };
      }),
    }));
  };

  const toggleClaimSlot = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId ? { ...post, slotClaimed: !post.slotClaimed } : post
      ),
    }));
  };

  const addLesson = (title: string, dueDay: DayId) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const lessonId = createId('lesson');
    const dueIndex = DAY_SCHEDULE.findIndex((d) => d.id === dueDay);
    const eligibleDays = DAY_SCHEDULE.slice(0, dueIndex >= 0 ? dueIndex + 1 : DAY_SCHEDULE.length);

    const stepTemplates: Array<{
      stepOrder: 1 | 2 | 3;
      label: MicroBlock['label'];
      minutes: 20 | 10 | 15;
    }> = [
      { stepOrder: 1, label: 'Read or watch', minutes: 20 },
      { stepOrder: 2, label: 'Explain in own words', minutes: 10 },
      { stepOrder: 3, label: 'Practice or ask 1 question', minutes: 15 },
    ];

    setState((prev) => {
      const usedByDay = new Map<DayId, number>();
      for (const day of DAY_SCHEDULE) {
        usedByDay.set(day.id, 0);
      }
      for (const block of prev.blocks) {
        usedByDay.set(block.assignedDay, (usedByDay.get(block.assignedDay) ?? 0) + block.minutes);
      }

      const newBlocks: MicroBlock[] = stepTemplates.map((template) => {
        let chosenDay = eligibleDays.find((day) => {
          const used = usedByDay.get(day.id) ?? 0;
          return used + template.minutes <= day.capMinutes;
        });

        if (!chosenDay) {
          chosenDay = eligibleDays.reduce((best, candidate) => {
            const bestRemaining = best.capMinutes - (usedByDay.get(best.id) ?? 0);
            const candidateRemaining = candidate.capMinutes - (usedByDay.get(candidate.id) ?? 0);
            return candidateRemaining > bestRemaining ? candidate : best;
          }, eligibleDays[0]);
        }

        usedByDay.set(chosenDay.id, (usedByDay.get(chosenDay.id) ?? 0) + template.minutes);

        return {
          id: createId('block'),
          lessonId,
          lessonTitle: cleanTitle,
          stepOrder: template.stepOrder,
          label: template.label,
          minutes: template.minutes,
          assignedDay: chosenDay.id,
          completed: false,
        };
      });

      return {
        ...prev,
        lessons: [...prev.lessons, { id: lessonId, title: cleanTitle, dueDay }],
        blocks: [...prev.blocks, ...newBlocks],
      };
    });
  };

  const toggleBlock = (blockId: string) => {
    setState((prev) => ({
      ...prev,
      blocks: prev.blocks.map((block) =>
        block.id === blockId ? { ...block, completed: !block.completed } : block
      ),
    }));
  };

  const moveBlockToSaturday = (fromDay: DayId) => {
    if (fromDay === 'Sat') return;
    setState((prev) => {
      const candidates = prev.blocks.filter((b) => b.assignedDay === fromDay);
      if (candidates.length === 0) return prev;

      const uncompleted = candidates.filter((b) => !b.completed);
      const pool = uncompleted.length > 0 ? uncompleted : candidates;
      const targetBlock = pool.reduce((largest, current) =>
        current.minutes > largest.minutes ? current : largest
      );

      return {
        ...prev,
        blocks: prev.blocks.map((block) =>
          block.id === targetBlock.id ? { ...block, assignedDay: 'Sat' } : block
        ),
      };
    });
  };

  const removeLesson = (lessonId: string) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== lessonId),
      blocks: prev.blocks.filter((b) => b.lessonId !== lessonId),
    }));
  };

  const submitTrainingAttempt = (problemId: ProblemId, attemptText: string) => {
    const trimmed = attemptText.trim();
    if (!trimmed) return;
    const problem = STEM_PROBLEMS.find((p) => p.id === problemId);
    if (!problem) return;

    setState((prev) => {
      const currentSession = prev.trainingSessions[problemId];
      if (currentSession.attempts.length >= 2) {
        return prev;
      }
      const step: 1 | 2 = currentSession.attempts.length === 0 ? 1 : 2;
      const hintReturned = step === 1 ? problem.hintStep1 : problem.hintStep2;

      return {
        ...prev,
        trainingSessions: {
          ...prev.trainingSessions,
          [problemId]: {
            ...currentSession,
            attempts: [
              ...currentSession.attempts,
              {
                id: createId('attempt'),
                step,
                attemptText: trimmed,
                hintReturned,
                timestamp: formatNowTimestamp(),
              },
            ],
          },
        },
      };
    });
  };

  const flagProblemForStuckBoard = (problemId: ProblemId): string => {
    const problem = STEM_PROBLEMS.find((p) => p.id === problemId);
    const session = state.trainingSessions[problemId];
    if (!problem) return '';

    if (session.flaggedPostId) {
      return session.flaggedPostId;
    }

    const latestAttempt = session.attempts[session.attempts.length - 1];
    const pseudonym =
      FILIPINO_PSEUDONYMS[state.posts.length % FILIPINO_PSEUDONYMS.length];
    const postId = createId('post');

    const newPost: StuckPost = {
      id: postId,
      subject: problem.subject,
      pseudonym,
      stuckStep: `${problem.label}: ${problem.prompt}`,
      attempt:
        latestAttempt?.attemptText ??
        'Completed two guided steps in Training Wheels and need a peer hint.',
      timestamp: formatNowTimestamp(),
      upvotes: 1,
      upvotedByMe: true,
      hints: [],
      slotClaimed: false,
      fromTrainingWheels: true,
    };

    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
      trainingSessions: {
        ...prev.trainingSessions,
        [problemId]: {
          ...prev.trainingSessions[problemId],
          flaggedPostId: postId,
        },
      },
    }));

    return postId;
  };

  const resetProblemSession = (problemId: ProblemId) => {
    setState((prev) => {
      const current = prev.trainingSessions[problemId];
      return {
        ...prev,
        archivedAttemptsCount: prev.archivedAttemptsCount + current.attempts.length,
        trainingSessions: {
          ...prev.trainingSessions,
          [problemId]: {
            attempts: [],
            flaggedPostId: null,
          },
        },
      };
    });
  };

  const resetDemoData = () => {
    setHighlightedPostId(null);
    setState(getDefaultPersistedState());
  };

  const metrics: HypothesisMetrics = useMemo(() => {
    const hintsCount = state.posts.reduce((acc, post) => acc + post.hints.length, 0);
    const slotsClaimedCount = state.posts.filter((post) => post.slotClaimed).length;
    const completedBlocksCount = state.blocks.filter((block) => block.completed).length;
    const activeAttemptsCount = Object.values(state.trainingSessions).reduce(
      (acc, session) => acc + session.attempts.length,
      0
    );
    const flaggedTopicsCount = state.posts.filter((post) => post.fromTrainingWheels).length;

    return {
      postsCount: state.posts.length,
      hintsCount,
      slotsClaimedCount,
      completedBlocksCount,
      totalBlocksCount: state.blocks.length,
      trainingAttemptsCount: state.archivedAttemptsCount + activeAttemptsCount,
      flaggedTopicsCount,
      fullAnswersCount: 0,
    };
  }, [state]);

  const [ledgerBaselineMetrics, setLedgerBaselineMetrics] = useState<HypothesisMetrics>(metrics);

  const markLedgerMetricsSeen = useCallback((seen: HypothesisMetrics) => {
    setLedgerBaselineMetrics((prev) => {
      if (
        prev.postsCount === seen.postsCount &&
        prev.hintsCount === seen.hintsCount &&
        prev.slotsClaimedCount === seen.slotsClaimedCount &&
        prev.completedBlocksCount === seen.completedBlocksCount &&
        prev.totalBlocksCount === seen.totalBlocksCount &&
        prev.trainingAttemptsCount === seen.trainingAttemptsCount &&
        prev.flaggedTopicsCount === seen.flaggedTopicsCount &&
        prev.fullAnswersCount === seen.fullAnswersCount
      ) {
        return prev;
      }
      return seen;
    });
  }, []);

  const value: SabayContextValue = {
    activeView,
    setActiveView,
    highlightedPostId,
    setHighlightedPostId,
    theme,
    toggleTheme,
    posts: state.posts,
    addPost,
    toggleUpvote,
    addHint,
    toggleClaimSlot,
    daySchedule: DAY_SCHEDULE,
    lessons: state.lessons,
    blocks: state.blocks,
    addLesson,
    toggleBlock,
    moveBlockToSaturday,
    removeLesson,
    stemProblems: STEM_PROBLEMS,
    trainingSessions: state.trainingSessions,
    submitTrainingAttempt,
    flagProblemForStuckBoard,
    resetProblemSession,
    metrics,
    ledgerBaselineMetrics,
    markLedgerMetricsSeen,
    resetDemoData,
  };

  return <SabayContext.Provider value={value}>{children}</SabayContext.Provider>;
}

export function useSabay(): SabayContextValue {
  const ctx = useContext(SabayContext);
  if (!ctx) {
    throw new Error('useSabay must be used within a SabayProvider');
  }
  return ctx;
}
