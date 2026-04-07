import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, Shield, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new URLSearchParams();
      data.append('username', formData.username);
      data.append('password', formData.password);

      const response = await api.post('/login', data, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('role', response.data.role);
      localStorage.setItem('name', response.data.name);
      localStorage.setItem('department', response.data.department || '');

      if (response.data.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
      toast.success(`Welcome back, ${response.data.name}!`);
    } catch (err) {
      toast.error('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-blue-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-md rounded-2xl p-8 border border-slate-700/50 shadow-2xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <img
              src="/nscet_logo.jpg"
              alt="NSCET Logo"
              className="w-24 h-24 object-contain drop-shadow-lg"
            />
          </div>
          <h2 className="text-3xl font-extrabold text-cyan-400 mb-1 tracking-wide">
            NSCET PORTAL
          </h2>
          <div className="text-cyan-500/90 font-bold text-sm tracking-[0.2em] mb-4">
            EFFICIENT SOLUTIONS
          </div>
          <p className="text-xs text-slate-400 uppercase tracking-widest">Nadar Saraswathi College of Engineering & Technology</p>
        </div>

        <div className="flex bg-slate-800/50 p-1 rounded-full mb-8 border border-slate-700/50">
          <button
            type="button"
            className={`flex-1 py-1.5 text-sm font-medium rounded-full transition-all duration-300 ${
              role === 'student' ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)] border border-cyan-500/30' : 'text-slate-400 hover:text-slate-200'
            }`}
            onClick={() => { setRole('student'); setFormData({ username: '', password: '' }); }}
          >
            Student
          </button>
          <button
            type="button"
            className={`flex-1 py-1.5 text-sm font-medium rounded-full transition-all duration-300 ${
              role === 'admin' ? 'bg-blue-500/20 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.2)] border border-blue-500/30' : 'text-slate-400 hover:text-slate-200'
            }`}
            onClick={() => { setRole('admin'); setFormData({ username: '', password: '' }); }}
          >
            Admin
          </button>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-cyan-400 transition-colors">
                {role === 'student' ? <Hash size={18} /> : <Shield size={18} />}
              </div>
              <input
                id="username"
                type="text"
                required
                placeholder={role === 'student' ? 'Register Number' : 'Admin Email Address'}
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-medium"
                value={formData.username}
                onChange={e => setFormData({...formData, username: e.target.value})}
              />
            </div>

            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-cyan-400 transition-colors">
                <Lock size={18} />
              </div>
              <input
                id="password"
                type="password"
                required
                placeholder="Password"
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-medium"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <button type="submit" className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg hover:shadow-cyan-500/25 transition-all duration-300">
            Sign In
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          <Link to="/register" className="text-slate-400 hover:text-cyan-400 transition-colors font-medium">
            New User? Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
