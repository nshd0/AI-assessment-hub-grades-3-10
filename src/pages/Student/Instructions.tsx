import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAssessmentStore } from '../../store/useAuthStore';
import { FileText, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { StudentHeader } from '../../components/StudentHeader';
import { StudentFooter } from '../../components/StudentFooter';

export default function Instructions() {
  const navigate = useNavigate();
  const { gradeId, lessonId, studentDetails } = useAssessmentStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!studentDetails) {
    navigate('/student-details');
    return null;
  }

  const handleStart = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/start-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentDetails,
          gradeId,
          lessonId
        })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to start assessment');
      }

      navigate(`/assessment/${data.assessmentId}`, { state: { questions: data.questions } });

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      <StudentHeader subtitle="Current Assessment" title="Pre-Assessment Setup" />

      <main className="flex-1 overflow-y-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="max-w-2xl w-full space-y-6 sm:space-y-8 bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 sm:gap-4 border-b border-slate-100 pb-4 sm:pb-6">
            <button onClick={() => navigate('/student-details')} disabled={loading} className="p-2 sm:p-3 -ml-2 sm:-ml-3 rounded-full hover:bg-slate-100 text-slate-600 transition-colors disabled:opacity-50 shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center">
              <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 shrink-0" />
                <span>Instructions</span>
              </h2>
            </div>
          </div>

          <div className="prose prose-blue prose-sm sm:prose-base text-slate-600 w-full">
            <ul className="space-y-4">
              <li className="flex gap-2">
                <span className="font-bold text-blue-600 shrink-0">•</span>
                <span>This assessment consists of up to <strong>20 Multiple Choice Questions (MCQs)</strong> covering Beginner to Challenge difficulty levels.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-600 shrink-0">•</span>
                <span>Each question has exactly <strong>one correct answer</strong>.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-600 shrink-0">•</span>
                <span>You can review all your answers before making the final submission.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-blue-600 shrink-0">•</span>
                <span>Do not refresh the page during the assessment as it may reset your progress.</span>
              </li>
            </ul>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm flex items-start gap-3 w-full">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="pt-4 w-full">
            <button
              onClick={handleStart}
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 className="h-5 w-5 animate-spin" />}
              {loading ? 'Preparing Assessment...' : 'Start Assessment'}
            </button>
          </div>
        </div>
      </main>

      <StudentFooter />
    </div>
  );
}
