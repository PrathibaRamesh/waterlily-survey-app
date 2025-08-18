export interface Question {
  id: string;
  title: string;
  description: string;
  type: 'text' | 'number' | 'email' | 'select' | 'radio' | 'checkbox' | 'textarea';
  options?: string[];
  required: boolean;
  placeholder?: string;
}

export interface SurveyResponse {
  id: string;
  userId: string;
  responses: Record<string, any>;
  submittedAt: Date;
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface ValidationError {
  questionId: string;
  message: string;
}