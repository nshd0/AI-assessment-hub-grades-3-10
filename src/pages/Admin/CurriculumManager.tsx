import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Database, Loader2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

export default function CurriculumManager() {
  const { user } = useAuthStore();
  const [seeding, setSeeding] = useState(false);
  const navigate = useNavigate();

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const res = await fetch('/api/seed', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${await user.getIdToken()}`
        }
      });
      if (res.ok) {
        alert('Database seeded successfully! Grades, Units, Lessons, and sample Questions added.');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to seed');
      }
    } catch (err) {
      alert('Error seeding database');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <button onClick={() => navigate('/admin')} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="text-xl font-bold text-slate-900">Curriculum Manager</h1>
        </div>
      </nav>

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Curriculum Seed</h2>
            <p className="text-slate-600 mb-8">
              Manage the CBSE aligned curriculum here. For demonstration, you can seed the database with initial Grades and Lessons.
            </p>

            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-70"
            >
              {seeding ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5" />}
              Seed Initial Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}