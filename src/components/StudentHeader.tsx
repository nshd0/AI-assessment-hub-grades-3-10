import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { MoreVertical, ShieldAlert, ArrowLeft } from 'lucide-react';

export function StudentHeader({ title, subtitle, onBack }: { title?: string, subtitle?: string, onBack?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-slate-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between border-b border-slate-700 shadow-md shrink-0 z-20 relative">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button 
            onClick={onBack}
            className="p-1 sm:p-2 -ml-2 rounded-full hover:bg-slate-800 transition-colors text-slate-300 hover:text-white shrink-0 mr-1"
          >
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
        <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-lg sm:text-xl shrink-0">AI</div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm sm:text-lg leading-none uppercase tracking-wider truncate">AI Assessment</span>
            <span className="text-[8px] sm:text-[10px] text-slate-400 font-medium tracking-widest uppercase mt-1 truncate">K-12 Digital Excellence</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 sm:gap-6 shrink-0 pl-2">
        {(title || subtitle) && (
          <div className="flex flex-col items-end mr-2">
            {subtitle && <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-tighter hidden sm:block">{subtitle}</span>}
            {title && <span className="text-xs sm:text-sm font-medium text-blue-400 truncate max-w-[120px] sm:max-w-xs text-right">{title}</span>}
          </div>
        )}
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 -mr-2 rounded-full hover:bg-slate-800 transition-colors text-slate-300 hover:text-white"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-50">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/admin/login');
                }}
                className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 font-medium flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-slate-400" />
                Admin Portal
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
