export enum StudyMode {
  SUMMARY = 'SUMMARY',
  FLASHCARDS = 'FLASHCARDS',
  QUIZ = 'QUIZ',
  QA = 'QA'
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SummaryData {
  title: string;
  keyPoints: string[];
  summary: string;
}

export type AnalysisResult = 
  | { type: StudyMode.FLASHCARDS; data: Flashcard[] }
  | { type: StudyMode.QUIZ; data: QuizQuestion[] }
  | { type: StudyMode.SUMMARY; data: SummaryData }
  | { type: StudyMode.QA; data: null };

export interface APIError {
  message: string;
  details?: string;
}