export interface TranscriptTurn {
  question: string;
  userAnswer: string;
  aiObservation: string;
  betterAnswer: string;
}

export interface InterviewReport {
  overallScore: number;
  clarityScore: number;
  structureScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvementsNeeded: {
    area: string;
    actionStep: string;
  }[];
  betterVersions: {
    question: string;
    original: string;
    improved: string;
    reason: string;
  }[];
}

export interface SavedSession {
  _id: string;
  candidateName: string;
  targetRole: string;
  comfortLevel: ComfortLevel;
  report: {
    overallScore: number;
    clarityScore: number;
    structureScore: number;
  };
  createdAt: string;
}