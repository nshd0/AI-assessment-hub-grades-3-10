import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { Loader2, LayoutGrid, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAssessmentStore } from '../../store/useAuthStore';
import { StudentHeader } from '../../components/StudentHeader';
import { StudentFooter } from '../../components/StudentFooter';

export default function Assessment() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const questions = location.state?.questions || [];
  const { studentDetails } = useAssessmentStore();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isReview, setIsReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);

  useEffect(() => {
    if (!questions.length) {
      navigate('/select-grade');
    }
  }, [questions, navigate]);

  if (!questions.length) return null;

  const currentQ = questions[currentIndex];
  const unanswered = questions.length - Object.keys(answers).length;

  const handleOptionSelect = (optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [currentQ.id]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (unanswered > 0) {
      const confirmSubmit = window.confirm(`You have ${unanswered} unanswered questions. Are you sure you want to submit?`);
      if (!confirmSubmit) return;
    }
    
    setSubmitting(true);
    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentId: id, answers })
      });
      const data = await res.json();
      if (res.ok) {
        navigate(`/results/${id}`);
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isReview) {
    return (
      <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
        <StudentHeader subtitle="Current Assessment" title="Review Submission" />

        <main className="flex flex-1 overflow-auto items-center justify-center p-4 sm:p-8">
          <div className="max-w-3xl w-full space-y-6 sm:space-y-8 bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Review Your Answers</h2>
            
            {unanswered > 0 && (
              <div className="bg-amber-50 text-amber-800 p-4 rounded-lg text-sm border border-amber-200">
                You have {unanswered} unanswered question{unanswered > 1 ? 's' : ''}.
              </div>
            )}

            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3 sm:gap-4">
              {questions.map((q: any, i: number) => {
                const isAnswered = answers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    onClick={() => { setIsReview(false); setCurrentIndex(i); }}
                    className={cn(
                      "aspect-square rounded flex items-center justify-center text-sm font-bold transition-all min-h-[44px] min-w-[44px]",
                      isAnswered 
                        ? "bg-blue-600 text-white hover:bg-blue-700" 
                        : "bg-slate-100 text-slate-500 border border-slate-300 hover:bg-slate-200"
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 pt-6 border-t border-slate-100">
              <button
                onClick={() => setIsReview(false)}
                className="w-full sm:w-auto px-6 py-3 sm:py-2 border border-slate-300 rounded-lg text-slate-600 font-bold hover:bg-slate-100 min-h-[48px]"
              >
                Back to Questions
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3 sm:py-2 bg-slate-900 text-white font-bold rounded-lg shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 min-h-[48px]"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Assessment
              </button>
            </div>
          </div>
        </main>
        
        <StudentFooter />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden relative">
      <StudentHeader subtitle="Current Assessment" title="Unit Assessment" />

      {/* Mobile Question Navigator Modal */}
      {showMobileNav && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col md:hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h3 className="font-bold text-lg text-slate-900">Questions</h3>
            <button onClick={() => setShowMobileNav(false)} className="p-2 -mr-2 bg-slate-100 rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center">
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
            <div>
              <div className="grid grid-cols-5 gap-3">
                {questions.map((q: any, i: number) => {
                  const isCurrent = i === currentIndex;
                  const isAnswered = answers[q.id] !== undefined;
                  
                  return (
                    <button
                      key={q.id}
                      onClick={() => { setCurrentIndex(i); setShowMobileNav(false); }}
                      className={cn(
                        "aspect-square rounded flex items-center justify-center text-sm font-bold transition-all min-h-[44px] min-w-[44px]",
                        isCurrent 
                          ? "bg-blue-100 text-blue-700 border-2 border-blue-500 ring-2 ring-blue-200"
                          : isAnswered 
                            ? "bg-blue-600 text-white" 
                            : "bg-slate-100 text-slate-500 border border-slate-300"
                      )}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col gap-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-blue-600 rounded"></div><span className="text-sm">Answered</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-slate-100 border border-slate-300 rounded"></div><span className="text-sm">Unanswered</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-blue-100 border-2 border-blue-500 rounded"></div><span className="text-sm">Current</span></div>
            </div>
          </div>
          <div className="p-4 border-t border-slate-200 bg-white pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              onClick={() => { setIsReview(true); setShowMobileNav(false); }}
              className="w-full py-3 bg-slate-900 text-white font-bold text-sm rounded-lg min-h-[48px]"
            >
              Review & Submit
            </button>
          </div>
        </div>
      )}

      <main className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shrink-0 z-0">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Student Details</span>
            </div>
            <p className="text-sm font-bold text-slate-900 truncate">{studentDetails?.name || 'Student'}</p>
            <p className="text-[11px] text-slate-500 truncate">
              {studentDetails?.class ? `Grade ${studentDetails.class}` : 'Grade N/A'}
              {studentDetails?.section ? ` - Sec ${studentDetails.section}` : ''} 
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Assessment Progress</h4>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q: any, i: number) => {
                  const isCurrent = i === currentIndex;
                  const isAnswered = answers[q.id] !== undefined;
                  
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(i)}
                      className={cn(
                        "h-8 w-8 rounded flex items-center justify-center text-xs font-bold transition-all hover:opacity-80",
                        isCurrent 
                          ? "bg-blue-100 text-blue-700 border border-blue-400 ring-2 ring-blue-500 ring-offset-1"
                          : isAnswered 
                            ? "bg-blue-600 text-white hover:bg-blue-700" 
                            : "bg-slate-100 text-slate-500 border border-slate-300"
                      )}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Curriculum Mapping</h4>
              <div className="space-y-2">
                {currentQ.topic && (
                  <div className="p-2 bg-slate-50 rounded border border-slate-200">
                    <p className="text-[10px] font-bold text-slate-600 uppercase">Topic</p>
                    <p className="text-xs text-slate-800 break-words">{currentQ.topic}</p>
                  </div>
                )}
                {currentQ.competency && (
                  <div className="p-2 bg-slate-50 rounded border border-slate-200">
                    <p className="text-[10px] font-bold text-slate-600 uppercase">Competency</p>
                    <p className="text-xs text-slate-800 break-words">{currentQ.competency}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 bg-white">
            <button
              onClick={() => setIsReview(true)}
              className="w-full py-2 bg-slate-900 text-white font-bold text-sm rounded-lg hover:bg-slate-800 transition-colors"
            >
              Review & Submit
            </button>
          </div>
        </aside>

        {/* Main Assessment Area */}
        <section className="flex-1 flex flex-col relative overflow-hidden bg-slate-50 z-0">
          <div className="flex items-center justify-between p-4 sm:p-6 sm:px-8 border-b border-slate-200 md:border-b-0 bg-white md:bg-transparent shrink-0">
            <div className="flex gap-2 flex-wrap items-center">
              <button 
                onClick={() => setShowMobileNav(true)}
                className="md:hidden mr-2 p-2 bg-slate-100 rounded-lg text-slate-600 min-h-[40px] min-w-[40px] flex items-center justify-center border border-slate-200"
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              {currentQ.difficulty && (
                <span className="px-2 py-1 bg-amber-100 text-amber-800 text-[10px] font-bold rounded uppercase border border-amber-200">
                  Difficulty: {currentQ.difficulty}
                </span>
              )}
              {currentQ.cognitiveLevel && (
                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-[10px] font-bold rounded uppercase border border-purple-200 hidden sm:inline-block">
                  Cognitive: {currentQ.cognitiveLevel}
                </span>
              )}
            </div>
            <span className="text-slate-500 text-xs sm:text-sm font-medium bg-slate-100 md:bg-white px-3 py-1 rounded-full border border-slate-200">
              {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="bg-white p-5 sm:p-8 rounded-xl shadow-sm border border-slate-200 max-w-4xl mx-auto w-full">
              <h2 className="text-lg sm:text-xl md:text-2xl font-semibold leading-relaxed text-slate-900 mb-6 sm:mb-8 overflow-wrap-anywhere">
                {currentQ.questionText}
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                {currentQ.options.map((option: string, idx: number) => {
                  const isSelected = answers[currentQ.id] === idx;
                  const letter = String.fromCharCode(65 + idx); 
                  
                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      className={cn(
                        "flex items-start sm:items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-lg text-left transition-all group min-h-[60px]",
                        isSelected
                          ? "border-2 border-blue-600 bg-blue-50"
                          : "border border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0 transition-colors mt-0.5 sm:mt-0",
                        isSelected
                          ? "border-2 border-blue-600 text-blue-600 bg-white"
                          : "border-2 border-slate-300 text-slate-500 bg-white group-hover:border-blue-500 group-hover:text-blue-600"
                      )}>
                        {letter}
                      </div>
                      <span className={cn(
                        "text-sm sm:text-base leading-snug sm:leading-relaxed overflow-wrap-anywhere",
                        isSelected ? "text-blue-900 font-bold" : "text-slate-700 font-medium"
                      )}>
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="bg-white border-t border-slate-200 p-4 sm:p-6 shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="max-w-4xl mx-auto flex justify-between items-center gap-4">
              <button
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="flex-1 sm:flex-none px-4 sm:px-6 py-3 border border-slate-300 rounded-lg text-slate-600 font-bold hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] min-w-[100px]"
              >
                Previous
              </button>
              
              <div className="flex gap-2 items-center flex-1 sm:flex-none justify-end">
                {currentIndex === questions.length - 1 ? (
                  <button
                    onClick={() => setIsReview(true)}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-slate-900 text-white font-bold rounded-lg shadow hover:bg-slate-800 transition-colors min-h-[48px]"
                  >
                    Review
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow hover:bg-blue-700 transition-colors min-h-[48px]"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
