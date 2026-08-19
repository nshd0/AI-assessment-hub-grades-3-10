import { create } from 'zustand';
import { User } from 'firebase/auth';

interface AuthState {
  user: User | null;
  role: string | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setRole: (role: string | null) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setLoading: (isLoading) => set({ isLoading })
}));

interface AssessmentState {
  gradeId: string | null;
  lessonId: string | null;
  studentDetails: any | null;
  setGradeId: (id: string) => void;
  setLessonId: (id: string) => void;
  setStudentDetails: (details: any) => void;
}

export const useAssessmentStore = create<AssessmentState>((set) => ({
  gradeId: null,
  lessonId: null,
  studentDetails: null,
  setGradeId: (id) => set({ gradeId: id }),
  setLessonId: (id) => set({ lessonId: id }),
  setStudentDetails: (details) => set({ studentDetails: details })
}));
