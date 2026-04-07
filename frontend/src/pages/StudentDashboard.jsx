import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Clock, CheckCircle2, Send, AlertTriangle, MessageSquare, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [isRaising, setIsRaising] = useState(false);

  const [newComplaint, setNewComplaint] = useState({
    title: '', description: '', category: 'academic', priority: 'medium', assigned_admin_id: ''
  });

  useEffect(() => { 
    fetchComplaints(); 
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const res = await api.get('/admins');
      setAdmins(res.data);
      if (res.data.length > 0) {
        setNewComplaint(prev => ({ ...prev, assigned_admin_id: res.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to load admins');
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data);
    } catch (err) {
      toast.error('Failed to load complaints');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('title', newComplaint.title);
      formData.append('description', newComplaint.description);
      formData.append('category', newComplaint.category);
      formData.append('priority', newComplaint.priority);
      formData.append('assigned_admin_id', newComplaint.assigned_admin_id);
      await api.post('/complaints', formData);
      toast.success('Complaint submitted directly to Assignee!');
      setNewComplaint({ title: '', description: '', category: 'academic', priority: 'medium', assigned_admin_id: admins.length > 0 ? admins[0].id : '' });
      setIsRaising(false);
      fetchComplaints();
    } catch (err) {
      toast.error('Failed to raise complaint');
    }
  };

  const priorityColors = {
    low: 'text-green-400 border-green-400/30 bg-green-400/10',
    medium: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
    high: 'text-red-400 border-red-400/30 bg-red-400/10'
  };

  const statusColors = {
    pending: 'text-yellow-400',
    resolved: 'text-green-400',
    escalated: 'text-rose-400'
  };

  return (
    <div className="min-h-screen bg-transparent relative">
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
         <div className="absolute top-[20%] left-[10%] w-96 h-96 bg-cyan-900/20 rounded-full filter blur-[120px]"></div>
         <div className="absolute top-[60%] right-[10%] w-[500px] h-[500px] bg-blue-900/20 rounded-full filter blur-[150px]"></div>
      </div>

      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-10"
        >
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">Complaint Terminal</h2>
          <button onClick={() => setIsRaising(!isRaising)} className="neon-btn !w-auto">
            <PlusCircle className="mr-2 h-5 w-5 inline" /> {isRaising ? 'Abort' : 'Raise a complaint'}
          </button>
        </motion.div>

        <AnimatePresence>
          {isRaising && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-10 overflow-hidden"
            >
              <div className="glass-panel p-8 rounded-2xl relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500"></div>
                <h3 className="text-xl font-semibold mb-6 flex items-center text-cyan-400">
                  <Send className="w-5 h-5 mr-3" /> Initiate Transmission
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative w-full">
                      <input id="c_title" required type="text" placeholder=" " className="block rounded-lg px-4 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 peer shadow-inner transition-colors" value={newComplaint.title} onChange={e => setNewComplaint({...newComplaint, title: e.target.value})} />
                      <label htmlFor="c_title" className="absolute text-sm text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-valid:scale-75 peer-valid:-translate-y-4 peer-focus:text-cyan-400 cursor-text pointer-events-none">Subject</label>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <select className="block rounded-lg px-4 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner transition-colors cursor-pointer" value={newComplaint.assigned_admin_id} onChange={e => setNewComplaint({...newComplaint, assigned_admin_id: parseInt(e.target.value)})}>
                          {admins.map(a => (
                             <option key={a.id} className="bg-slate-900" value={a.id}>{a.name} ({a.department})</option>
                          ))}
                        </select>
                        <span className="absolute text-xs text-cyan-400 -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 pointer-events-none">Designated Assignee</span>
                      </div>
                      
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="relative">
                        <select className="block rounded-lg px-4 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner transition-colors cursor-pointer" value={newComplaint.category} onChange={e => setNewComplaint({...newComplaint, category: e.target.value})}>
                          <option className="bg-slate-900" value="academic">Academic</option>
                          <option className="bg-slate-900" value="administrative">Administrative</option>
                          <option className="bg-slate-900" value="hostel">Hostel</option>
                          <option className="bg-slate-900" value="other">Other</option>
                        </select>
                        <span className="absolute text-xs text-cyan-400 -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 pointer-events-none">Category</span>
                      </div>
                      
                      <div className="relative">
                        <select className="block rounded-lg px-4 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner transition-colors cursor-pointer" value={newComplaint.priority} onChange={e => setNewComplaint({...newComplaint, priority: e.target.value})}>
                          <option className="bg-slate-900" value="low">Low Priority</option>
                          <option className="bg-slate-900" value="medium">Medium Priority</option>
                          <option className="bg-slate-900" value="high">High Priority</option>
                        </select>
                        <span className="absolute text-xs text-cyan-400 -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 pointer-events-none">Priority</span>
                      </div>
                    </div>

                    <div className="md:col-span-2 relative mt-4 w-full">
                      <textarea id="c_desc" required rows={4} placeholder=" " className="block rounded-lg px-4 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 peer shadow-inner transition-colors resize-none" value={newComplaint.description} onChange={e => setNewComplaint({...newComplaint, description: e.target.value})} />
                      <label htmlFor="c_desc" className="absolute text-sm text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-valid:scale-75 peer-valid:-translate-y-4 peer-focus:text-cyan-400 cursor-text pointer-events-none">Complaint Details</label>
                    </div>


                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="neon-btn !w-auto">Submit</button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-6">
          {complaints.length === 0 ? (
             <div className="text-center py-16 glass-panel rounded-2xl">
               <AlertTriangle className="mx-auto h-12 w-12 text-slate-500 mb-3" />
               <p className="text-slate-400">No transmissions found.</p>
             </div>
          ) : (
            complaints.map((c, i) => (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} key={c.id} 
                className="glass-panel p-6 rounded-2xl hover:border-cyan-500/50 transition-colors duration-300"
              >
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <h3 className="text-lg font-bold text-slate-100">{c.title}</h3>
                      <span className={`px-2.5 py-0.5 border rounded text-[10px] uppercase font-bold tracking-wider ${priorityColors[c.priority]}`}>
                        {c.priority} 
                      </span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold bg-slate-800 ${statusColors[c.status]}`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-4">{c.description}</p>
                    {c.attachment_path && (
                      <a
                        href={`/uploads/${c.attachment_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-900/20 border border-cyan-800/40 px-3 py-1.5 rounded-lg mb-4 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        View Attachment
                      </a>
                    )}
                    <div className="flex gap-4 text-xs text-slate-500 font-medium">
                      <span>Category: <span className="text-slate-300 uppercase">{c.category}</span></span>
                    </div>
                  </div>
                </div>

                {c.responses && c.responses.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-700/50 space-y-4">
                    <h4 className="text-sm font-semibold text-cyan-400 mb-4 flex items-center"><MessageSquare className="w-4 h-4 mr-2"/> Encrypted Replies</h4>
                    {c.responses.map(r => (
                      <div key={r.id} className="bg-slate-900/60 p-4 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-slate-300 bg-slate-800 px-2 py-1 rounded">{r.admin_name}</span>
                          <span className="text-xs text-slate-500">{new Date(r.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-slate-300">{r.message}</p>
                        {r.attachment_path && (
                          <a
                            href={`/uploads/${r.attachment_path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-900/20 border border-cyan-800/40 px-3 py-1.5 rounded-lg mt-3 transition-colors"
                          >
                            <Download className="w-3 h-3" />
                            View Attachment
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
