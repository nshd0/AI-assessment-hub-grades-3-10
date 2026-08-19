import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAssessmentStore } from '../../store/useAuthStore';
import { UserCircle, ArrowLeft } from 'lucide-react';
import { StudentHeader } from '../../components/StudentHeader';
import { StudentFooter } from '../../components/StudentFooter';

export default function StudentDetails() {
  const navigate = useNavigate();
  const { gradeId, lessonId, setStudentDetails, studentDetails } = useAssessmentStore();
  
  const [formData, setFormData] = useState({
    name: studentDetails?.name || '',
    class: studentDetails?.class || '',
    section: studentDetails?.section || '',
    admissionNumber: studentDetails?.admissionNumber || ''
  });

  if (!gradeId || !lessonId) {
    navigate('/select-grade');
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentDetails(formData);
    navigate('/instructions');
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      <StudentHeader subtitle="Current Assessment" title="Student Profile" />

      <main className="flex-1 overflow-y-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="max-w-xl w-full space-y-6 sm:space-y-8 bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 sm:gap-4 border-b border-slate-100 pb-4 sm:pb-6">
            <button onClick={() => navigate('/select-lesson')} className="p-2 sm:p-3 -ml-2 sm:-ml-3 rounded-full hover:bg-slate-100 text-slate-600 transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center">
              <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                <UserCircle className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 shrink-0" />
                <span>Student Login</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">Please enter your information to proceed</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Full Name *</label>
              <input 
                required
                type="text"
                className="block w-full rounded-md border border-slate-300 px-4 py-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Jane Doe"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Class/Grade *</label>
                <input 
                  required
                  type="text"
                  className="block w-full rounded-md border border-slate-300 px-4 py-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
                  value={formData.class}
                  onChange={(e) => setFormData({...formData, class: e.target.value})}
                  placeholder="e.g. 8"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Section *</label>
                <input 
                  required
                  type="text"
                  className="block w-full rounded-md border border-slate-300 px-4 py-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
                  value={formData.section}
                  onChange={(e) => setFormData({...formData, section: e.target.value})}
                  placeholder="e.g. A"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Admission Number *</label>
              <input 
                required
                type="text"
                className="block w-full rounded-md border border-slate-300 px-4 py-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-base"
                value={formData.admissionNumber}
                onChange={(e) => setFormData({...formData, admissionNumber: e.target.value})}
                placeholder="e.g. ADM12345"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Login to Assessment
              </button>
            </div>
          </form>
        </div>
      </main>

      <StudentFooter />
    </div>
  );
}