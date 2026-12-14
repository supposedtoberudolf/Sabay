export type ViewId = 'overview' | 'stuck-board' | 'planner' | 'training-wheels';
export type ThemeMode = 'dark' | 'light';
export type Subject = 'Calculus' | 'Chemistry' | 'Thermodynamics' | 'Communication';
export type HintAuthorRole = 'Classmate' | 'TA Lia';
export type DayId = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
export type ProblemId = 'chem-co2' | 'calc-ibp' | 'thermo-water';

export const FILIPINO_PSEUDONYMS = [
  'Anonymous Heron',
  'Anonymous Maya',
  'Anonymous Carabao',
  'Anonymous Pigeon',
  'Anonymous Tarsier',
  'Anonymous Kingfisher',
] as const;

export interface StuckHint {
  id: string;
  role: HintAuthorRole;
  text: string;
  timestamp: string;
}

export interface StuckPost {
  id: string;
  subject: Subject;
  pseudonym: string;
  stuckStep: string;
  attempt: string;
  timestamp: string;
  upvotes: number;
  upvotedByMe: boolean;
  hints: StuckHint[];
  slotClaimed: boolean;
  fromTrainingWheels?: boolean;
}

export interface DayConfig {
  id: DayId;
  label: DayId;
  constraint: string;
  capMinutes: number;
}

export interface Lesson {
  id: string;
  title: string;
  dueDay: DayId;
}

export interface MicroBlock {
  id: string;
  lessonId: string;
  lessonTitle: string;
  stepOrder: 1 | 2 | 3;
  label: 'Read or watch' | 'Explain in own words' | 'Practice or ask 1 question';
  minutes: 20 | 10 | 15;
  assignedDay: DayId;
  completed: boolean;
}

export interface StemProblem {
  id: ProblemId;
  label: string;
  subject: Exclude<Subject, 'Communication'>;
  prompt: string;
  hintStep1: string;
  hintStep2: string;
}

export interface TrainingAttemptEntry {
  id: string;
  step: 1 | 2;
  attemptText: string;
  hintReturned: string;
  timestamp: string;
}

export interface ProblemSession {
  attempts: TrainingAttemptEntry[];
  flaggedPostId: string | null;
}

export interface HypothesisMetrics {
  postsCount: number;
  hintsCount: number;
  slotsClaimedCount: number;
  completedBlocksCount: number;
  totalBlocksCount: number;
  trainingAttemptsCount: number;
  flaggedTopicsCount: number;
  fullAnswersCount: 0;
}
