export interface Grade {
  id: string;
  name: string;
  curricularStage: string;
  displayOrder: number;
  active: boolean;
}

export interface Unit {
  id: string;
  gradeId: string;
  title: string;
  description: string;
  displayOrder: number;
  active: boolean;
}

export interface Lesson {
  id: string;
  gradeId: string;
  unitId: string;
  title: string;
  description: string;
  learningObjectives?: string[];
  competencies?: string[];
  displayOrder: number;
  active: boolean;
}

export interface Question {
  id?: string;
  gradeId: string;
  unitId?: string;
  lessonId: string;
  questionText: string;
  options: string[];
  correctOption?: number; // Hidden from client
  explanation?: string; // Hidden from client until result
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Challenge';
  cognitiveLevel: 'Remember' | 'Understand' | 'Apply' | 'Analyse' | 'Evaluate' | 'Create';
  competency: string;
  topic?: string;
  status: 'draft' | 'approved' | 'archived';
}

export interface Assessment {
  id?: string;
  studentDetails: {
    name: string;
    class: string;
    section: string;
    rollNumber?: string;
    studentId?: string;
    schoolName?: string;
  };
  gradeId: string;
  lessonId: string;
  status: 'in_progress' | 'completed';
  questionSnapshot?: any[];
  answers?: Record<string, number>;
  score?: number;
  percentage?: number;
  correctCount?: number;
  incorrectCount?: number;
  unansweredCount?: number;
  performanceLevel?: string;
  detailedAnalysis?: any[];
  reportUrl?: string;
  createdAt?: any;
  submittedAt?: any;
}
