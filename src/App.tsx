import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useEffect, useState } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { useAuthStore } from './store/useAuthStore';

// Pages
import SelectGrade from './pages/Student/SelectGrade';
import SelectLesson from './pages/Student/SelectLesson';
import StudentDetails from './pages/Student/StudentDetails';
import Instructions from './pages/Student/Instructions';
import Assessment from './pages/Student/Assessment';
import Results from './pages/Student/Results';

import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import CurriculumManager from './pages/Admin/CurriculumManager';
import QuestionBank from './pages/Admin/QuestionBank';

export default function App() {
  const { setUser, setRole, setLoading } = useAuthStore();
  const [init, setInit] = useState(true);

  useEffect(() => {
    let unsubDoc: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      // Cleanup previous doc listener if exists
      if (unsubDoc) {
        unsubDoc();
        unsubDoc = undefined;
      }

      if (user) {
        try {
          unsubDoc = onSnapshot(doc(db, 'users', user.uid), (userDoc) => {
            if (userDoc.exists()) {
              setRole(userDoc.data()?.role || 'student');
            } else {
              setRole('student');
            }
            if (init) {
              setInit(false);
              setLoading(false);
            }
          }, (error) => {
            console.error("Error listening to user role", error);
            if (init) {
              setInit(false);
              setLoading(false);
            }
          });
        } catch (error) {
          console.error("Error setting up user listener", error);
          if (init) {
            setInit(false);
            setLoading(false);
          }
        }
      } else {
        setRole(null);
        if (init) {
          setInit(false);
          setLoading(false);
        }
      }
    });

    return () => {
      unsubAuth();
      if (unsubDoc) unsubDoc();
    };
  }, [setUser, setRole, setLoading, init]);

  if (init) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Student Routes */}
        <Route path="/" element={<Navigate to="/select-grade" replace />} />
        <Route path="/select-grade" element={<SelectGrade />} />
        <Route path="/select-lesson" element={<SelectLesson />} />
        <Route path="/student-details" element={<StudentDetails />} />
        <Route path="/instructions" element={<Instructions />} />
        <Route path="/assessment/:id" element={<Assessment />} />
        <Route path="/results/:id" element={<Results />} />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/curriculum" element={<CurriculumManager />} />
        <Route path="/admin/questions" element={<QuestionBank />} />
      </Routes>
    </BrowserRouter>
  );
}