import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutList, CheckCircle2, Clock, CheckIcon, AlertTriangle, Search, Filter, Download, Paperclip, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total_assigned: 0, pending: 0, resolved: 0, escalated: 0 });
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [responseMsg, setResponseMsg] = useState('');
  const [markResolved, setMarkResolved] = useState(false);
  const [filterMode, setFilterMode] = useState('all');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => { loadData(); }, []);

  const loadData = () => {
    fetchStats();
    fetchComplaints();
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data);
    } catch (err) {
      toast.error('Failed to load tickets');
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    try {
      const formData = new FormData();
      formData.append('message', responseMsg);
      formData.append('mark_resolved', markResolved);
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      await api.post(`/reply/${selectedComplaint.id}`, formData);
      toast.success('Reply submitted successfully');
      setSelectedComplaint(null);
      setResponseMsg('');
      setMarkResolved(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadData();
    } catch (err) {
      toast.error('Failed to send reply');
    }
  };

  const filteredComplaints = complaints.filter(c => {
    if (filterMode === 'all') return true;
    return c.status === filterMode;
  });

  const StatCard = ({ title, value, icon, gradient }) => (
    <div className={`glass-panel p-6 rounded-2xl relative overflow-hidden group`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
      <div className="flex justify-between items-center relative z-10">
        <div>
          <p className="text-slate-400 text-sm mb-2">{title}</p>
          <p className="text-4xl font-bold text-slate-100">{value}</p>
        </div>
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/50">
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent relative flex flex-col">
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
         <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-indigo-900/20 rounded-full filter blur-[150px]"></div>
         <div className="absolute bottom-[-10%] right-[10%] w-[400px] h-[400px] bg-cyan-900/20 rounded-full filter blur-[150px]"></div>
      </div>

      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <StatCard title="Assigned Nodes" value={stats.total_assigned} icon={<LayoutList className="text-cyan-400 w-6 h-6" />} gradient="from-cyan-500 to-blue-500" />
          <StatCard title="Processing" value={stats.pending} icon={<Clock className="text-yellow-400 w-6 h-6" />} gradient="from-yellow-500 to-orange-500" />
          <StatCard title="Resolved" value={stats.resolved} icon={<CheckCircle2 className="text-green-400 w-6 h-6" />} gradient="from-green-500 to-emerald-500" />
          <StatCard title="Escalated" value={stats.escalated} icon={<AlertTriangle className="text-rose-400 w-6 h-6" />} gradient="from-rose-500 to-red-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
          {/* List View */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="glass-panel rounded-2xl flex-1 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-slate-900/40">
                <h3 className="font-bold text-slate-100 flex items-center">
                  <Filter className="w-4 h-4 mr-2 text-cyan-500" /> Active Complaints 
                  <span className="ml-3 bg-cyan-900/50 text-cyan-400 text-xs px-2 py-0.5 rounded-full border border-cyan-800">{filteredComplaints.length}</span>
                </h3>
                <select 
                  className="bg-slate-800 border border-slate-700 text-sm text-slate-300 rounded-lg p-1.5 outline-none focus:border-cyan-500"
                  value={filterMode} onChange={e => setFilterMode(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="escalated">Escalated</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="p-4 overflow-y-auto space-y-3 flex-1 h-[600px] custom-scrollbar">
                {filteredComplaints.length === 0 && (
                   <div className="text-center py-20">
                     <CheckIcon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                     <p className="text-slate-400">Queue is clear.</p>
                   </div>
                )}
                {filteredComplaints.map(c => (
                  <motion.div key={c.id} whileHover={{ x: 4 }}
                    onClick={() => setSelectedComplaint(c)}
                    className={`cursor-pointer bg-slate-900/40 border p-4 rounded-xl transition-all ${selectedComplaint?.id === c.id ? 'border-cyan-500 shadow-[0_0_15px_rgba(8,145,178,0.2)] bg-slate-800/60' : 'border-slate-700/50 hover:border-slate-600'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                       <h4 className="font-bold text-slate-200">{c.title}</h4>
                       <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                         c.priority === 'high' ? 'bg-red-400/10 text-red-400 border border-red-400/20' : 
                         c.priority === 'medium' ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20' : 
                         'bg-green-400/10 text-green-400 border border-green-400/20'
                       }`}>{c.priority}</span>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">{c.description}</p>
                    <div className="flex justify-between text-xs font-semibold uppercase tracking-wider">
                      <span className="text-slate-500">Student #{c.student_id}</span>
                      <span className={c.status === 'pending' ? 'text-yellow-500' : c.status === 'escalated' ? 'text-rose-500' : 'text-green-500'}>{c.status}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Panel */}
          <div className="lg:col-span-1">
            <div className="glass-panel rounded-2xl h-full flex flex-col overflow-hidden border-t-4 border-t-cyan-500">
              {selectedComplaint ? (
                <AnimatePresence mode="wait">
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-6 flex-1 flex flex-col h-full">
                    <h3 className="text-xl font-bold text-slate-100 mb-4">{selectedComplaint.title}</h3>
                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 mb-4 flex-1">
                      <p className="text-slate-300 text-sm whitespace-pre-wrap">{selectedComplaint.description}</p>
                    </div>

                    {selectedComplaint.attachment_path && (
                      <a
                        href={`/uploads/${selectedComplaint.attachment_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-900/20 border border-cyan-800/40 px-3 py-2 rounded-lg mb-4 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Attachment
                      </a>
                    )}

                    {selectedComplaint.responses && selectedComplaint.responses.length > 0 && (
                      <div className="mb-6 space-y-3 overflow-y-auto max-h-48 custom-scrollbar pr-1">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center mb-2">
                          <MessageSquare className="w-3.5 h-3.5 mr-2 text-cyan-500/70" /> Transmission History
                        </h4>
                        {selectedComplaint.responses.map(r => (
                          <div key={r.id} className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60 hover:border-slate-700/80 transition-colors">
                            <div className="flex justify-between items-center mb-1.5">
                              <span className="text-[10px] font-bold text-cyan-500/80 uppercase">{r.admin_name}</span>
                              <span className="text-[10px] text-slate-600">{new Date(r.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-3">{r.message}</p>
                            {r.attachment_path && (
                              <a
                                href={`/uploads/${r.attachment_path}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[10px] text-cyan-400 hover:text-cyan-300 mt-2 bg-cyan-950/30 px-2 py-1 rounded-md border border-cyan-900/40"
                              >
                                <Download className="w-2.5 h-2.5" /> View Evidence
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <form onSubmit={handleReply} className="mt-auto">
                       <div className="relative mb-4 w-full">
                         <textarea id="reply_msg" required rows={4} className="block rounded-lg px-4 pb-2 pt-5 w-full text-sm text-slate-100 bg-slate-950/50 border border-slate-700/60 appearance-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 peer shadow-inner transition-colors resize-none" placeholder=" " value={responseMsg} onChange={e => setResponseMsg(e.target.value)} />
                         <label htmlFor="reply_msg" className="absolute text-sm text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 peer-valid:scale-75 peer-valid:-translate-y-4 peer-focus:text-cyan-400 cursor-text pointer-events-none">Admin Response</label>
                       </div>

                       {/* File Attachment for Admin */}
                       <div className="mb-4">
                         <label className="flex items-center gap-3 cursor-pointer group">
                           <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950/50 border border-slate-700/60 hover:border-cyan-500/60 transition-colors text-sm text-slate-400 group-hover:text-cyan-400 w-full">
                             <Paperclip className="w-4 h-4" />
                             <span>{selectedFile ? selectedFile.name : 'Attach file (PDF, JPG, PNG)'}</span>
                           </div>
                           <input
                             ref={fileInputRef}
                             type="file"
                             accept=".pdf,.jpg,.jpeg,.png"
                             className="hidden"
                             onChange={e => setSelectedFile(e.target.files[0] || null)}
                           />
                         </label>
                         {selectedFile && (
                           <button type="button" onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                             className="mt-1 text-xs text-rose-400 hover:text-rose-300">
                             ✕ Remove attachment
                           </button>
                         )}
                       </div>
                       
                       <div className="flex items-center mb-6 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 cursor-pointer" onClick={() => setMarkResolved(!markResolved)}>
                         <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 ${markResolved ? 'bg-cyan-500 border-cyan-500' : 'border-slate-500'}`}>
                            {markResolved && <CheckIcon className="w-3 h-3 text-white" />}
                         </div>
                         <span className="text-sm text-slate-300 select-none">Mark as Resolved</span>
                       </div>

                       <button type="submit" className="neon-btn">Submit Response</button>
                    </form>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center h-[600px]">
                   <Search className="w-12 h-12 mb-4 opacity-50" />
                   <p>Awaiting Node Selection.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
