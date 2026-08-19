import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuthStore } from '../../store/useAuthStore';
import { Loader2, Plus, Sparkles, Trash2, Check, ArrowLeft, X } from 'lucide-react';
import { Question } from '../../types';
import { useNavigate } from 'react-router';

export default function QuestionBank() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  
  const [genForm, setGenForm] = useState({
    grade: '8',
    lesson: 'Introduction to AI',
    topic: 'Computer Vision',
    count: 3
  });

  const { user } = useAuthStore();
  const navigate = useNavigate();

  const fetchQuestions = async () => {
    try {
      const q = query(collection(db, 'questions'), orderBy('gradeId'));
      const snap = await getDocs(q);
      setQuestions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Question)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await user.getIdToken()}`
        },
        body: JSON.stringify({
          grade: genForm.grade,
          lesson: genForm.lesson,
          topic: genForm.topic,
          count: Number(genForm.count)
        })
      });
      const data = await res.json();
      if (res.ok) {
        for (let q of data.questions) {
          const { addDoc, collection } = await import('firebase/firestore');
          await addDoc(collection(db, 'questions'), {
            ...q,
            gradeId: `grade-${genForm.grade}`,
            lessonId: `lesson-${genForm.lesson.toLowerCase().replace(/\s+/g, '-')}`,
            status: 'draft'
          });
        }
        await fetchQuestions();
        setShowGenerateModal(false);
        alert('Questions generated successfully!');
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate questions');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'questions', id), { status });
      fetchQuestions();
    } catch (err) {
      alert('Update failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteDoc(doc(db, 'questions', id));
      fetchQuestions();
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <button onClick={() => navigate('/admin')} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="text-xl font-bold text-slate-900">Question Bank</h1>
        </div>
      </nav>

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Manage Questions</h2>
              <p className="text-sm sm:text-base text-slate-500">Add, review, and organize assessment questions</p>
            </div>
            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <button 
                onClick={() => setShowGenerateModal(true)}
                className="flex-1 sm:flex-none flex justify-center items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-purple-700 transition-colors"
              >
                <Sparkles className="w-5 h-5" />
                <span>Generate AI</span>
              </button>
              <button className="flex-1 sm:flex-none flex justify-center items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                <Plus className="w-5 h-5" /> <span>Add Manual</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading questions...</div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Question</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Details</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {questions.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-900 line-clamp-2">{q.questionText}</p>
                        <p className="text-xs text-slate-500 mt-1">Ans: {q.options[q.correctOption!]}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        <span className="block">{q.difficulty}</span>
                        <span className="block text-xs">{q.cognitiveLevel}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          q.status === 'approved' ? 'bg-green-100 text-green-800' :
                          q.status === 'draft' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {q.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {q.status === 'draft' && (
                          <button onClick={() => handleUpdateStatus(q.id!, 'approved')} className="text-green-600 hover:text-green-900 mr-4" title="Approve">
                            <Check className="w-5 h-5" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(q.id!)} className="text-red-600 hover:text-red-900" title="Delete">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {showGenerateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Generate Questions
              </h3>
              <button onClick={() => setShowGenerateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleGenerateAI} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Grade Level</label>
                <input
                  type="text"
                  required
                  value={genForm.grade}
                  onChange={e => setGenForm({...genForm, grade: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g. 8"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lesson Name</label>
                <input
                  type="text"
                  required
                  value={genForm.lesson}
                  onChange={e => setGenForm({...genForm, lesson: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g. Introduction to AI"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Topic / Focus Area</label>
                <input
                  type="text"
                  required
                  value={genForm.topic}
                  onChange={e => setGenForm({...genForm, topic: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g. Computer Vision"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Number of Questions</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={genForm.count}
                  onChange={e => setGenForm({...genForm, count: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generating}
                  className="flex-1 flex justify-center items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-70"
                >
                  {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Generate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}