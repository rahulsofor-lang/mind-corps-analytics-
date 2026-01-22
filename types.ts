
export type QuestionType = 'multiple-choice' | 'text' | 'boolean' | 'likert';

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: Option[];
  correctAnswer?: string;
  explanation?: string;
  domain: string;      // Domínio da pergunta (ex: Demandas Quantitativas)
  isInverted: boolean; // Se a pontuação deve ser invertida (Sim/Não)
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  topic: string;
  questions: Question[];
}

export interface Answer {
  questionId: string;
  value: string;
  sector?: string;
}

export interface Company {
  nomeFantasia: string;
  razaoSocial: string;
  cnpj: string;
  employeeCount: number;
  sectors: string[];
  roles: string[];
  password: string;
  code: string;
  responses?: UserResponse[];
}

export interface UserResponse {
  id: string;
  answers: Answer[];
  timestamp: number;
  sector?: string;
}

export interface RiskMatrixRow {
  domain: string;
  severity: number; // Calculado automaticamente
  probability: string; // Preenchido pelo técnico
  classification: string; // Preenchido pelo técnico
}
