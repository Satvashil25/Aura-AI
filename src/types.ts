export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';
export type LearningMode = 'mentor' | 'interview' | 'fast-track';

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  audioUrl?: string;
}

export interface UserProgress {
  completedTopics: string[];
  quizScores: Record<string, number>;
  level: LearningLevel;
  mode: LearningMode;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}
