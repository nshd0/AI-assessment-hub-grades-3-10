import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Download, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';
import { StudentHeader } from '../../components/StudentHeader';
import { StudentFooter } from '../../components/StudentFooter';

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const headers: any = {};
        if (user) {
          headers.Authorization = `Bearer ${await user.getIdToken()}`;
        }
        const res = await fetch(`/api/assessment/${id}`, { headers });
        const data = await res.json();
        if (res.ok) {
          setResult(data);
        } else {
          setError(data.error);
        }
      } catch (err) {
        setError('Failed to fetch results');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [id, user]);

  const handleDownloadReport = async () => {
    setPdfLoading(true);
    try {
      const headers: any = { 'Content-Type': 'application/json' };
      if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;

      const res = await fetch('/api/generate-report', {
        method: 'POST',
        headers,
        body: JSON.stringify({ assessmentId: id })
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.open(data.url, '_blank');
      } else {
        alert(data.error || 'Failed to generate report');
      }
    } catch (err) {
      alert('Error generating report');
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading results...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  if (!result) return null;

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden relative">
      <StudentHeader subtitle="Current Assessment" title="Assessment Results" />

      <main className="flex-1 overflow-y-auto py-6 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
          
          {/* Header Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-blue-500"></div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">Assessment Completed</h1>
            <p className="text-slate-500 text-sm sm:text-base">Great job, {result.studentDetails.name}!</p>
            
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row justify-center gap-6 sm:gap-12">
              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-black text-blue-600 mb-1">{result.percentage}%</div>
                <div className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-widest">Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1 mt-2">{result.performanceLevel}</div>
                <div className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-widest">Level</div>
              </div>
            </div>
            
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
              <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 px-4 py-3 sm:py-2 rounded-xl font-bold text-sm">
                <CheckCircle className="w-5 h-5 shrink-0" /> <span>{result.correctCount} Correct</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-red-600 bg-red-50 px-4 py-3 sm:py-2 rounded-xl font-bold text-sm">
                <XCircle className="w-5 h-5 shrink-0" /> <span>{result.incorrectCount} Incorrect</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-slate-500 bg-slate-100 px-4 py-3 sm:py-2 rounded-xl font-bold text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" /> <span>{result.unansweredCount} Unanswered</span>
              </div>
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-slate-200">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4 sm:mb-6">Question Analysis</h2>
            <div className="space-y-4 sm:space-y-6">
              {result.detailedAnalysis?.map((item: any, idx: number) => {
                const q = result.questionSnapshot.find((qs: any) => qs.id === item.questionId);
                return (
                  <div key={idx} className="p-4 sm:p-6 rounded-2xl border border-slate-100 bg-slate-50">
                    <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 mb-2 sm:mb-4">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5",
                        item.isCorrect ? "bg-green-100 text-green-700" : (item.studentAnswer === undefined || item.studentAnswer === null ? "bg-slate-200 text-slate-600" : "bg-red-100 text-red-700")
                      )}>
                        {idx + 1}
                      </div>
                      <div className="flex-1 w-full">
                        <p className="font-medium text-slate-900 mb-2">{q?.questionText}</p>
                        
                        <div className="space-y-2 mt-4">
                          {q?.options.map((opt: string, optIdx: number) => {
                            const isStudentChoice = item.studentAnswer === optIdx;
                            const isCorrectChoice = item.correctOption === optIdx;
                            return (
                              <div key={optIdx} className={cn(
                                "px-4 py-3 rounded-xl border text-sm flex items-start sm:items-center justify-between gap-2 min-h-[44px]",
                                isCorrectChoice ? "border-green-300 bg-green-50 text-green-800 font-medium" : 
                                (isStudentChoice && !item.isCorrect ? "border-red-300 bg-red-50 text-red-800" : "border-slate-200 bg-white text-slate-600")
                              )}>
                                <span className="flex-1 overflow-wrap-anywhere">{opt}</span>
                                {isCorrectChoice && <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5 sm:mt-0" />}
                                {isStudentChoice && !item.isCorrect && <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5 sm:mt-0" />}
                              </div>
                            )
                          })}
                        </div>

                        {q?.explanation && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-xl text-sm text-blue-900 border border-blue-100">
                            <span className="font-bold block mb-1">Explanation:</span>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200">
            <button 
              onClick={() => navigate('/select-grade')}
              className="w-full sm:w-auto px-6 py-3 font-bold text-slate-600 border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors min-h-[48px]"
            >
              Start New Assessment
            </button>
            
            <button 
              onClick={handleDownloadReport}
              disabled={pdfLoading}
              className="w-full sm:w-auto flex justify-center items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors disabled:opacity-70 min-h-[48px]"
            >
              {pdfLoading ? <RefreshCw className="w-5 h-5 animate-spin shrink-0" /> : <Download className="w-5 h-5 shrink-0" />}
              <span>Download PDF Report</span>
            </button>
          </div>

        </div>
      </main>

      <StudentFooter />
    </div>
  );
}