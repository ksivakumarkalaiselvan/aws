import { useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, Shield } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const name = localStorage.getItem('name');
  const role = localStorage.getItem('role');
  const department = localStorage.getItem('department');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="glass-panel border-x-0 border-t-0 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent tracking-wide">
              SMART GRID
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-slate-300">
              {role === 'admin' ? <Shield className="h-4 w-4 mr-2 text-cyan-500" /> : <UserIcon className="h-4 w-4 mr-2 text-cyan-500" />}
              <span className="font-medium mr-2">{name}</span>
              {role && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                  {role === 'admin' ? `Admin • ${department || 'Sector'}` : 'Student'}
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
