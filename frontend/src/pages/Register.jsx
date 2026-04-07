import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Lock, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  
  const [studentData, setStudentData] = useState({ name: '', register_number: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/register/student', studentData);
      toast.success('Registration successful! You may access your portal.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-700/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
      
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md z-10 glass-panel rounded-2xl p-8">
        <h2 className="text-3xl font-extrabold text-center mb-8 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          Student Enrollment
        </h2>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
            <div className="relative w-full">
              <input id="s_name" required type="text" placeholder=" " className="block rounded-lg pl-11 pr-2.5 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner transition-colors peer" onChange={e => setStudentData({...studentData, name: e.target.value})} />
              <label htmlFor="s_name" className="absolute text-sm text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-valid:scale-75 peer-valid:-translate-y-4 peer-focus:text-cyan-400 cursor-text pointer-events-none">Full Name</label>
              <User size={18} className="absolute left-4 top-[1.125rem] text-cyan-500 pointer-events-none" />
            </div>
            
            <div className="relative w-full">
              <input id="s_reg" required type="text" placeholder=" " className="block rounded-lg pl-11 pr-2.5 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner transition-colors peer" onChange={e => setStudentData({...studentData, register_number: e.target.value})} />
              <label htmlFor="s_reg" className="absolute text-sm text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-valid:scale-75 peer-valid:-translate-y-4 peer-focus:text-cyan-400 cursor-text pointer-events-none">Register Number</label>
              <Hash size={18} className="absolute left-4 top-[1.125rem] text-cyan-500 pointer-events-none" />
            </div>

            <div className="relative w-full">
              <input id="s_pwd" required type="password" placeholder=" " className="block rounded-lg pl-11 pr-2.5 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner transition-colors peer" onChange={e => setStudentData({...studentData, password: e.target.value})} />
              <label htmlFor="s_pwd" className="absolute text-sm text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-11 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-valid:scale-75 peer-valid:-translate-y-4 peer-focus:text-cyan-400 cursor-text pointer-events-none">Secure Password</label>
              <Lock size={18} className="absolute left-4 top-[1.125rem] text-cyan-500 pointer-events-none" />
            </div>
          </motion.div>

          <button type="submit" className="neon-btn">E N R O L L</button>
        </form>

        <div className="mt-8 text-center text-sm">
          <Link to="/login" className="text-slate-400 hover:text-cyan-400 transition-colors">Return to Gateway</Link>
        </div>
      </motion.div>
    </div>
  );
}
