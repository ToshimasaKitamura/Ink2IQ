export interface QuizQuestion {
  id: number;
  type: "multiple_choice" | "true_false";
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Quiz {
  title: string;
  questions: QuizQuestion[];
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  answers: { questionId: number; selectedAnswer: number; isCorrect: boolean }[];
}
