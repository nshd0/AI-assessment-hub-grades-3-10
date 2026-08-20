import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAssessmentStore } from '../../store/useAuthStore';
import { Grade } from '../../types';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { StudentHeader } from '../../components/StudentHeader';
import { StudentFooter } from '../../components/StudentFooter';

export default function SelectGrade() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const setGradeId = useAssessmentStore((s) => s.setGradeId);

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const q = query(collection(db, 'grades'), where('active', '==', true));
        const snap = await getDocs(q);
        let data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Grade));
        // Sort in memory to avoid composite index requirement
        data.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        setGrades(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGrades();
  }, []);

  const handleSelect = (gradeId: string) => {
    setGradeId(gradeId);
    navigate('/select-lesson');
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      <StudentHeader subtitle="Setup" title="Select Grade" />

      <main className="flex-1 overflow-y-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="max-w-3xl w-full space-y-6 sm:space-y-8">
          <div className="text-center">
            <GraduationCap className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-blue-600" />
            <h2 className="mt-4 sm:mt-6 text-2xl sm:text-3xl font-extrabold text-slate-900">AI Assessment Hub</h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">Select your Grade to begin</p>
          </div>

          {loading ? (
            <div className="text-center text-slate-500 py-8">Loading grades...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
              {grades.map((grade) => (
                <button
                  key={grade.id}
                  onClick={() => handleSelect(grade.id)}
                  className="min-h-[80px] sm:min-h-[100px] w-full relative rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm hover:border-blue-500 hover:ring-1 hover:ring-blue-500 transition-all text-left group flex items-center justify-between"
                >
                  <div className="pr-4">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">{grade.name}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">{grade.curricularStage}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-500 transition-colors shrink-0" />
                </button>
              ))}
              {grades.length === 0 && (
                <div className="col-span-1 sm:col-span-2 text-center text-sm text-slate-500 py-8 bg-white rounded-xl border border-dashed border-slate-300">
                  No active grades available. Ask your administrator to set up the curriculum.
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <StudentFooter />
    </div>
  );
}
