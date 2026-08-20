import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAssessmentStore } from '../../store/useAuthStore';
import { Lesson } from '../../types';
import { BookOpen, ArrowLeft, ArrowRight } from 'lucide-react';
import { StudentHeader } from '../../components/StudentHeader';
import { StudentFooter } from '../../components/StudentFooter';

export default function SelectLesson() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { gradeId, setLessonId } = useAssessmentStore();

  useEffect(() => {
    if (!gradeId) {
      navigate('/select-grade');
      return;
    }

    const fetchLessons = async () => {
      try {
        const q = query(collection(db, 'lessons'), where('gradeId', '==', gradeId));
        const snap = await getDocs(q);
        let data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
        // Sort and filter in memory to avoid composite index error
        data = data.filter(lesson => lesson.active === true);
        data.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        setLessons(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLessons();
  }, [gradeId, navigate]);

  const handleSelect = (lessonId: string) => {
    setLessonId(lessonId);
    navigate('/student-details');
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      <StudentHeader subtitle="Setup" title="Select Lesson" />

      <main className="flex-1 overflow-y-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="max-w-3xl w-full space-y-6 sm:space-y-8">
          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <button onClick={() => navigate('/select-grade')} className="p-2 sm:p-3 -ml-2 sm:-ml-3 rounded-full hover:bg-slate-200 text-slate-600 transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center">
              <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 shrink-0" />
                <span>Select Lesson</span>
              </h2>
            </div>
          </div>

          {loading ? (
            <div className="text-center text-slate-500 py-8">Loading lessons...</div>
          ) : (
            <div className="space-y-4">
              {lessons.map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => handleSelect(lesson.id)}
                  className="min-h-[80px] w-full relative rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm hover:border-blue-500 hover:ring-1 hover:ring-blue-500 transition-all text-left group flex items-center justify-between"
                >
                  <div className="pr-4">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">{lesson.title}</h3>
                    {lesson.description && <p className="text-xs sm:text-sm text-slate-500 mt-1 line-clamp-2 sm:line-clamp-none">{lesson.description}</p>}
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-500 transition-colors shrink-0" />
                </button>
              ))}
              {lessons.length === 0 && (
                <div className="text-center text-sm text-slate-500 py-8 bg-white rounded-xl border border-dashed border-slate-300">
                  No lessons available for this grade yet.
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