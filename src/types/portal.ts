export type PortalSection = 'overview' | 'aptitude' | 'alerts' | 'placements' | 'saved';

export type ExamStream = 'All' | 'Engineering & Tech' | 'Management' | 'Global Grad' | 'Civil & Law';

export interface AptitudeExam {
  id: string;
  code: string;
  name: string;
  conductingBody: string;
  stream: Exclude<ExamStream, 'All'>;
  durationMinutes: number;
  scoreScale: string;
  nextWindow: string;
  registrationDeadline: string;
  fee: string;
  mode: string;
  summary: string;
  sections: {
    title: string;
    weight: string;
    topics: string[];
  }[];
  eligibility: string;
  targetCareers: string[];
}

export type QuizDomain = 'Quantitative' | 'Logical' | 'Verbal' | 'Data Interpretation';

export interface QuizQuestion {
  id: string;
  domain: QuizDomain;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  completedAt: string;
  score: number;
  total: number;
  durationSeconds: number;
  domainScores: Record<QuizDomain, { correct: number; total: number }>;
  recommendedStream: string;
}

export type AlertStream = 'All' | 'STEM & AI' | 'Business & Finance' | 'Design & Policy' | 'Healthcare';
export type AlertStatus = 'Open' | 'Closing Soon' | 'Upcoming';

export interface ScholarshipAlert {
  id: string;
  title: string;
  provider: string;
  country: string;
  stream: Exclude<AlertStream, 'All'>;
  degreeLevel: string;
  awardValue: string;
  deadline: string;
  daysRemaining: number;
  status: AlertStatus;
  eligibility: string[];
  documents: string[];
  summary: string;
}

export interface CourseAlert {
  id: string;
  title: string;
  institution: string;
  stream: Exclude<AlertStream, 'All'>;
  format: 'Online' | 'Hybrid' | 'On-Campus';
  duration: string;
  tuitionOrGrant: string;
  enrollmentDeadline: string;
  status: AlertStatus;
  outcomes: string[];
  modules: string[];
}

export type PlacementSector = 'All' | 'Software & AI' | 'Core Engineering' | 'Consulting & Finance' | 'Product & Design';

export interface PlacementRecord {
  id: string;
  company: string;
  sector: Exclude<PlacementSector, 'All'>;
  roleTrack: string;
  location: string;
  medianPackage: string;
  medianNumericLpa: number;
  topQuartilePackage: string;
  hiringWindow: string;
  eligibilityCriteria: string;
  selectionRounds: string[];
  aptitudeFocus: string[];
  prepChecklist: string[];
  offersLastCycle: number;
}

export interface SectorBenchmark {
  sector: Exclude<PlacementSector, 'All'>;
  medianPackageNumeric: number;
  topQuartileNumeric: number;
  placementRatePercent: number;
  unitLabel: string;
}

export interface SavedState {
  scholarshipIds: string[];
  courseIds: string[];
  placementIds: string[];
  examIds: string[];
  alertSubscriptions: Exclude<AlertStream, 'All'>[];
  quizHistory: QuizAttempt[];
}
