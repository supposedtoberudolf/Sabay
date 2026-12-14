import {
  DayConfig,
  Lesson,
  MicroBlock,
  ProblemId,
  ProblemSession,
  StemProblem,
  StuckPost,
} from '../types/sabay';

export const DAY_SCHEDULE: DayConfig[] = [
  { id: 'Mon', label: 'Mon', constraint: '2h commute', capMinutes: 60 },
  { id: 'Tue', label: 'Tue', constraint: 'Dance practice', capMinutes: 40 },
  { id: 'Wed', label: 'Wed', constraint: '2h commute', capMinutes: 60 },
  { id: 'Thu', label: 'Thu', constraint: 'Org meeting', capMinutes: 30 },
  { id: 'Fri', label: 'Fri', constraint: '2h commute', capMinutes: 75 },
  { id: 'Sat', label: 'Sat', constraint: 'Rest day', capMinutes: 120 },
];

export const INITIAL_POSTS: StuckPost[] = [
  {
    id: 'post-1',
    subject: 'Calculus',
    pseudonym: 'Anonymous Heron',
    stuckStep:
      'Step 3 of integration by parts for ∫ x eˣ dx: I keep looping back to the same integral.',
    attempt:
      'I set u = eˣ and dv = x dx, which gave me (1/2)x² eˣ − ∫ (1/2)x² eˣ dx and made the power bigger instead of simpler.',
    timestamp: '9:04 PM',
    upvotes: 7,
    upvotedByMe: false,
    slotClaimed: true,
    hints: [
      {
        id: 'hint-101',
        role: 'TA Lia',
        text: 'Flip u and dv: pick u = x so du = dx drops the polynomial degree to 0 on the next step.',
        timestamp: '9:11 PM',
      },
    ],
  },
  {
    id: 'post-2',
    subject: 'Chemistry',
    pseudonym: 'Anonymous Maya',
    stuckStep:
      'Limiting reactant mole ratio in CO₂ combustion: got stuck converting grams of O₂.',
    attempt:
      'Balanced C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O, then divided 32 g O₂ by 16 g/mol instead of 32 g/mol before comparing the 1:5 ratio.',
    timestamp: '8:42 PM',
    upvotes: 5,
    upvotedByMe: false,
    slotClaimed: false,
    hints: [
      {
        id: 'hint-102',
        role: 'Classmate',
        text: 'Oxygen gas is diatomic (O₂), so its molar mass is 32.0 g/mol, not 16.0 g/mol. Recompute n(O₂) first.',
        timestamp: '8:50 PM',
      },
    ],
  },
  {
    id: 'post-3',
    subject: 'Thermodynamics',
    pseudonym: 'Anonymous Carabao',
    stuckStep:
      'First Law sign convention when work is done ON the system vs BY the system.',
    attempt:
      'Using ΔU = Q − W from our engineering slides, I plugged in +150 J for compression work, which lowered ΔU even though compressing a gas should add energy.',
    timestamp: '8:15 PM',
    upvotes: 9,
    upvotedByMe: false,
    slotClaimed: false,
    hints: [],
  },
  {
    id: 'post-4',
    subject: 'Communication',
    pseudonym: 'Anonymous Tarsier',
    stuckStep:
      'Narrowing our Purposive Comm policy brief thesis so it stops reading like an AI summary.',
    attempt:
      'Drafted a broad claim about jeepney modernization affecting commuters, but my instructor noted it lacks one specific local stakeholder and measurable policy ask.',
    timestamp: '7:38 PM',
    upvotes: 4,
    upvotedByMe: false,
    slotClaimed: false,
    hints: [
      {
        id: 'hint-103',
        role: 'Classmate',
        text: 'Anchor the thesis on one route group (e.g., España to Quiapo drivers) and one concrete timeline relief mechanism.',
        timestamp: '7:54 PM',
      },
    ],
  },
];

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'lesson-calc-4',
    title: 'Calc Ch. 4 Integration',
    dueDay: 'Wed',
  },
  {
    id: 'lesson-gened-reading',
    title: 'Gen Ed 40-page Reading',
    dueDay: 'Thu',
  },
];

export const INITIAL_BLOCKS: MicroBlock[] = [
  {
    id: 'block-calc-1',
    lessonId: 'lesson-calc-4',
    lessonTitle: 'Calc Ch. 4 Integration',
    stepOrder: 1,
    label: 'Read or watch',
    minutes: 20,
    assignedDay: 'Mon',
    completed: true,
  },
  {
    id: 'block-calc-2',
    lessonId: 'lesson-calc-4',
    lessonTitle: 'Calc Ch. 4 Integration',
    stepOrder: 2,
    label: 'Explain in own words',
    minutes: 10,
    assignedDay: 'Tue',
    completed: true,
  },
  {
    id: 'block-calc-3',
    lessonId: 'lesson-calc-4',
    lessonTitle: 'Calc Ch. 4 Integration',
    stepOrder: 3,
    label: 'Practice or ask 1 question',
    minutes: 15,
    assignedDay: 'Tue',
    completed: false,
  },
  {
    id: 'block-gened-1',
    lessonId: 'lesson-gened-reading',
    lessonTitle: 'Gen Ed 40-page Reading',
    stepOrder: 1,
    label: 'Read or watch',
    minutes: 20,
    assignedDay: 'Mon',
    completed: true,
  },
  {
    id: 'block-gened-2',
    lessonId: 'lesson-gened-reading',
    lessonTitle: 'Gen Ed 40-page Reading',
    stepOrder: 2,
    label: 'Explain in own words',
    minutes: 10,
    assignedDay: 'Tue',
    completed: false,
  },
  {
    id: 'block-gened-3',
    lessonId: 'lesson-gened-reading',
    lessonTitle: 'Gen Ed 40-page Reading',
    stepOrder: 3,
    label: 'Practice or ask 1 question',
    minutes: 15,
    assignedDay: 'Thu',
    completed: false,
  },
];

export const STEM_PROBLEMS: StemProblem[] = [
  {
    id: 'chem-co2',
    label: 'Chemistry: grams of CO₂',
    subject: 'Chemistry',
    prompt: 'How many grams of CO₂ form when 12.0 g of C₃H₈ burn in excess O₂?',
    hintStep1:
      'Check the balanced combustion equation C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O first. Have you converted 12.0 g of C₃H₈ into moles using its molar mass, and what mole ratio links C₃H₈ to CO₂?',
    hintStep2:
      'Each 1 mole of C₃H₈ yields 3 moles of CO₂ when oxygen is in excess. Multiply your moles of propane by 3, then check which molar mass converts moles of CO₂ into grams.',
  },
  {
    id: 'calc-ibp',
    label: 'Calculus: ∫ x eˣ dx',
    subject: 'Calculus',
    prompt: 'Evaluate ∫ x eˣ dx using integration by parts.',
    hintStep1:
      'In ∫ u dv = u·v − ∫ v du, compare x and eˣ: which factor drops to a constant when differentiated? Write down your explicit choices for u and dv before substituting.',
    hintStep2:
      'Choose u = x (so du = dx) and dv = eˣ dx (so v = eˣ), then substitute all four terms into u·v − ∫ v du. What single basic exponential integral is left to evaluate?',
  },
  {
    id: 'thermo-water',
    label: 'Thermodynamics: heating water',
    subject: 'Thermodynamics',
    prompt:
      'How much heat (kJ) raises 250 g of water from 22 °C to 85 °C? (c = 4.184 J/g·°C)',
    hintStep1:
      'In q = m · c · ΔT, what temperature change ΔT = T_final − T_initial did you find, and what energy unit comes directly out of c = 4.184 J/g·°C? Check that your mass and temperature units cancel cleanly.',
    hintStep2:
      'Multiplying 250 g by 4.184 J/g·°C and ΔT yields heat in joules (J), whereas the prompt asks for kilojoules (kJ). What factor of 1,000 converts your joule result into kJ?',
  },
];

export const INITIAL_TRAINING_SESSIONS: Record<ProblemId, ProblemSession> = {
  'chem-co2': { attempts: [], flaggedPostId: null },
  'calc-ibp': { attempts: [], flaggedPostId: null },
  'thermo-water': { attempts: [], flaggedPostId: null },
};
