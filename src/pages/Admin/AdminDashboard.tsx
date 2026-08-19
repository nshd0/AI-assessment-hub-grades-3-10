import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuthStore } from '../../store/useAuthStore';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { LayoutDashboard, BookOpen, Database, Users, Settings, LogOut } from 'lucide-react';

export default function AdminDashboard() {
  const { user, role } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !['admin', 'super-admin', 'teacher'].includes(role || '')) {
      navigate('/admin/login');
    }
  }, [user, role, navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const menuItems = [
    { title: 'Curriculum Management', icon: BookOpen, path: '/admin/curriculum', color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Question Bank', icon: Database, path: '/admin/questions', color: 'text-purple-600', bg: 'bg-purple-50' },
    { title: 'Assessment Records', icon: LayoutDashboard, path: '/admin/assessments', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'User Management', icon: Users, path: '/admin/users', color: 'text-orange-600', bg: 'bg-orange-50' },
    { title: 'System Settings', icon: Settings, path: '/admin/settings', color: 'text-slate-600', bg: 'bg-slate-50' }
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center py-4 sm:py-0 sm:h-16 gap-4 sm:gap-0">
            <div className="flex items-center">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">AI Assessment Hub - Admin</h1>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4">
              <span className="text-xs sm:text-sm font-medium text-slate-600 truncate">{user.email} ({role})</span>
              <button 
                onClick={handleLogout}
                className="p-2 -mr-2 sm:mr-0 text-slate-400 hover:text-red-600 transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {menuItems.map((item) => (
            <Link
              key={item.title}
              to={item.path}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all group flex flex-col items-start min-h-[140px]"
            >
              <div className={`p-3 rounded-xl ${item.bg} mb-4`}>
                <item.icon className={`h-8 w-8 ${item.color}`} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.title}</h3>
              <p className="text-sm text-slate-500 mt-1">Manage and configure {item.title.toLowerCase()}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}