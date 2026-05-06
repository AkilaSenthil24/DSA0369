import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  History, 
  Plus, 
  CheckCircle2, 
  RotateCcw, 
  Trash2, 
  Calendar, 
  Clock, 
  BarChart3,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { StudyQueue, RevisionStack } from './lib/DataStructures';
import { StorageService, Task } from './lib/Storage';

type View = 'dashboard' | 'queue' | 'stack' | 'add';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [completedTasks, setCompletedTasks] = useState<Task[]>([]);
  const [totalStudyHours, setTotalStudyHours] = useState(0);

  // Initialize and Load Data
  useEffect(() => {
    const data = StorageService.load();
    if (data.pendingTasks.length === 0 && data.completedTasks.length === 0) {
      // Seed initial dummy data
      const initialPending: Task[] = [
        { id: '1', subject: 'Data Structures (Queues)', priority: 'High', deadline: '2026-05-10', duration: 3, createdAt: Date.now() - 100000 },
        { id: '2', subject: 'Algorithm Complexity', priority: 'Medium', deadline: '2026-05-12', duration: 2, createdAt: Date.now() - 50000 },
        { id: '3', subject: 'DBMS Normalization', priority: 'Low', deadline: '2026-05-15', duration: 4, createdAt: Date.now() },
      ];
      const initialCompleted: Task[] = [
        { id: '4', subject: 'Python Basics', priority: 'Low', deadline: '2026-05-01', duration: 2, createdAt: Date.now() - 500000 },
        { id: '5', subject: 'Operating Systems (Stack)', priority: 'High', deadline: '2026-05-05', duration: 3, createdAt: Date.now() - 200000 },
      ];
      setPendingTasks(initialPending);
      setCompletedTasks(initialCompleted);
      setTotalStudyHours(5);
    } else {
      setPendingTasks(data.pendingTasks);
      setCompletedTasks(data.completedTasks);
      setTotalStudyHours(data.totalStudyHours || 0);
    }
  }, []);

  // Save Data on Changes
  useEffect(() => {
    StorageService.save({
      pendingTasks,
      completedTasks,
      totalStudyHours
    });
  }, [pendingTasks, completedTasks, totalStudyHours]);

  // Use the Queue Data Structure (FIFO)
  const taskQueue = useMemo(() => new StudyQueue<Task>(pendingTasks), [pendingTasks]);
  
  // Use the Stack Data Structure (LIFO)
  const revisionStack = useMemo(() => new RevisionStack<Task>(completedTasks), [completedTasks]);

  // Handlers
  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
    };
    
    // Demonstrate Queue Operation: Enqueue
    const newQueue = [...pendingTasks, newTask];
    setPendingTasks(newQueue);
    setCurrentView('queue');
  };

  const completeTask = () => {
    const queue = new StudyQueue<Task>(pendingTasks);
    const completed = queue.dequeue(); // FIFO: Remove the first (oldest) task
    
    if (completed) {
      setPendingTasks(queue.getItems());
      
      // Demonstrate Stack Operation: Push
      setCompletedTasks(prev => [...prev, completed]);
      setTotalStudyHours(prev => prev + completed.duration);
    }
  };

  const undoCompletedTask = () => {
    const stack = new RevisionStack<Task>(completedTasks);
    const lastCompleted = stack.pop(); // LIFO: Remove the last (most recent) task
    
    if (lastCompleted) {
      setCompletedTasks(stack.getItems().reverse()); // Restore original order for state
      setTotalStudyHours(prev => Math.max(0, prev - lastCompleted.duration));
      
      // Put it back in the front of the queue
      setPendingTasks(prev => [lastCompleted, ...prev]);
    }
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your revision history?')) {
      setCompletedTasks([]);
    }
  };

  // Analytics Helpers
  const productivityScore = useMemo(() => {
    const total = pendingTasks.length + completedTasks.length;
    if (total === 0) return 0;
    return Math.round((completedTasks.length / total) * 100);
  }, [pendingTasks, completedTasks]);

  const chartData = useMemo(() => {
    // Subject distribution
    const subjects: Record<string, number> = {};
    [...pendingTasks, ...completedTasks].forEach(t => {
      subjects[t.subject] = (subjects[t.subject] || 0) + t.duration;
    });
    return Object.entries(subjects).map(([name, value]) => ({ name, value }));
  }, [pendingTasks, completedTasks]);

  return (
    <div className="flex min-h-screen bg-transparent">
      {/* Sidebar Navigation */}
      <nav className="w-72 glass-sidebar p-8 flex flex-col gap-10">
        <div className="flex items-center gap-3 px-2">
          <div className="w-11 h-11 bg-brand-500 rounded-xl flex items-center justify-center text-white shadow-xl shadow-brand-500/20">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">StudyFlow</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Intelligent Agent</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-2">Navigation</p>
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')} 
          />
          <NavItem 
            icon={<Clock size={20} />} 
            label="Study Queue" 
            active={currentView === 'queue'} 
            onClick={() => setCurrentView('queue')} 
            count={pendingTasks.length}
          />
          <NavItem 
            icon={<History size={20} />} 
            label="Revision Stack" 
            active={currentView === 'stack'} 
            onClick={() => setCurrentView('stack')} 
            count={completedTasks.length}
          />
        </div>

        <button 
          onClick={() => setCurrentView('add')}
          className="mt-4 flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-400 text-white py-4 px-6 rounded-2xl font-bold transition-all shadow-xl shadow-brand-500/30 active:scale-95"
        >
          <Plus size={20} />
          <span>Add New Task</span>
        </button>

        <div className="mt-auto">
          <div className="p-5 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider">LIFO Status</span>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-sm shadow-emerald-400/50"></div>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-500 transition-all duration-1000" 
                style={{ width: `${productivityScore}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 font-medium">Revision stack is active</p>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-10 overflow-y-auto h-screen bg-transparent">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10"
            >
              <header className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-bold text-white tracking-tight">System Operational</h2>
                  <p className="text-slate-400 mt-2 text-lg">Predictive study sequence is loaded.</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-1">Productivity Index</p>
                  <p className="text-5xl font-bold text-white drop-shadow-lg">{productivityScore}%</p>
                </div>
              </header>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard 
                  label="Network Tasks" 
                  value={pendingTasks.length + completedTasks.length} 
                  icon={<BookOpen className="text-indigo-300" />}
                  color="bg-white/5"
                />
                <StatCard 
                  label="Processed" 
                  value={completedTasks.length} 
                  icon={<CheckCircle2 className="text-emerald-300" />}
                  color="bg-emerald-500/10"
                />
                <StatCard 
                  label="Awaiting" 
                  value={pendingTasks.length} 
                  icon={<Clock className="text-amber-300" />}
                  color="bg-amber-500/10"
                />
                <StatCard 
                  label="Session Time" 
                  value={totalStudyHours} 
                  unit="hrs"
                  icon={<TrendingUp className="text-sky-300" />}
                  color="bg-sky-500/10"
                />
              </div>

              {/* Charts and Lists */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 glass-card p-10">
                  <div className="flex items-center justify-between mb-10">
                    <h3 className="text-2xl font-bold flex items-center gap-3">
                      <BarChart3 size={24} className="text-brand-400" />
                      Workload Distribution
                    </h3>
                  </div>
                  <div className="h-[320px] w-full">
                    {chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(12px)', color: '#fff' }}
                            itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
                            labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                          />
                          <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={48} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState message="System requires more study inputs." />
                    )}
                  </div>
                </div>

                <div className="glass-card p-10 flex flex-col">
                  <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
                    <AlertCircle size={24} className="text-rose-400" />
                    Priority Nodes
                  </h3>
                  <div className="space-y-5 flex-grow">
                    {pendingTasks.filter(t => t.priority === 'High').length > 0 ? (
                      pendingTasks
                        .filter(t => t.priority === 'High')
                        .slice(0, 4)
                        .map(task => (
                          <div key={task.id} className="p-5 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                            <p className="text-sm font-bold text-white">{task.subject}</p>
                            <div className="flex items-center gap-4 mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              <span className="flex items-center gap-1.5"><Clock size={12} className="text-brand-400" /> {task.duration} hrs</span>
                              <span className="flex items-center gap-1.5"><Calendar size={12} className="text-brand-400" /> {task.deadline}</span>
                            </div>
                          </div>
                        ))
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-slate-600">
                          <CheckCircle2 size={24} />
                        </div>
                        <p className="text-sm text-slate-500 italic px-4">No critical priority nodes detected in current queue.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'queue' && (
            <motion.div 
              key="queue"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-bold text-white">Study Queue</h2>
                  <p className="text-slate-400 mt-2 text-lg">Execution Mode: First-In-First-Out (FIFO)</p>
                </div>
                {pendingTasks.length > 0 && (
                  <button 
                    onClick={completeTask}
                    className="flex items-center gap-3 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/30 active:scale-95"
                  >
                    <CheckCircle2 size={20} />
                    Process Head Node
                  </button>
                )}
              </div>

              <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/5">
                        <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Ordinal</th>
                        <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Descriptor</th>
                        <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                        <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Time</th>
                        <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Expiry</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {pendingTasks.length > 0 ? (
                        pendingTasks.map((task, index) => (
                          <tr key={task.id} className={`${index === 0 ? "bg-brand-500/5 group" : "hover:bg-white/5"} transition-colors`}>
                            <td className="px-10 py-7">
                              <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-lg' : 'bg-white/5 text-slate-500'}`}>
                                #{index + 1}
                              </span>
                            </td>
                            <td className="px-10 py-7">
                              <p className="font-bold text-white text-lg">{task.subject}</p>
                              {index === 0 && <span className="text-[10px] text-brand-400 font-bold uppercase tracking-widest">Active Process</span>}
                            </td>
                            <td className="px-10 py-7">
                              <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border shadow-sm ${
                                task.priority === 'High' ? 'priority-high' : 
                                task.priority === 'Medium' ? 'priority-medium' : 'priority-low'
                              }`}>
                                {task.priority}
                              </span>
                            </td>
                            <td className="px-10 py-7 text-sm text-slate-300 font-semibold">{task.duration}h</td>
                            <td className="px-10 py-7 text-sm text-slate-300 font-semibold">{task.deadline}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-10 py-32 text-center">
                            <div className="flex flex-col items-center gap-6">
                              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-slate-700 animate-pulse">
                                <Clock size={40} />
                              </div>
                              <div>
                                <p className="text-slate-400 font-bold text-xl">Queue Empty</p>
                                <button onClick={() => setCurrentView('add')} className="text-brand-400 text-sm font-bold mt-3 hover:text-brand-300 hover:underline">Sync new study nodes</button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'stack' && (
            <motion.div 
              key="stack"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="space-y-10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-bold text-white">Revision Stack</h2>
                  <p className="text-slate-400 mt-2 text-lg">Execution Mode: Last-In-First-Out (LIFO)</p>
                </div>
                <div className="flex gap-4">
                  {completedTasks.length > 0 && (
                    <>
                      <button 
                        onClick={undoCompletedTask}
                        className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-bold hover:bg-white/10 transition-all active:scale-95 shadow-xl"
                      >
                        <RotateCcw size={20} />
                        Undo (Pop)
                      </button>
                      <button 
                        onClick={clearHistory}
                        className="flex items-center gap-3 px-8 py-4 bg-rose-500/20 border border-rose-500/20 text-rose-300 rounded-2xl font-bold hover:bg-rose-500/30 transition-all active:scale-95"
                      >
                        <Trash2 size={20} />
                        Purge History
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                <AnimatePresence initial={false}>
                  {completedTasks.length > 0 ? (
                    revisionStack.getItems().map((task, index) => (
                      <motion.div 
                        key={task.id}
                        layout
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className={`glass-card p-8 group relative ${index === 0 ? 'bg-brand-500/5 border-brand-500/30' : 'bg-white/5'} hover:-translate-y-2 transition-all cursor-default`}
                      >
                        {index === 0 && (
                          <div className="absolute -top-4 -right-4 bg-brand-500 text-white text-[10px] font-bold px-5 py-2 rounded-2xl shadow-xl shadow-brand-500/30 uppercase tracking-widest">
                            Top Of Stack
                          </div>
                        )}
                        <div className="flex items-start justify-between mb-8">
                          <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-brand-400 border border-white/5">
                            <BookOpen size={24} />
                          </div>
                          <span className="text-[10px] font-black text-white/20 tracking-tighter">NODE_{completedTasks.length - index}</span>
                        </div>
                        <h4 className="text-xl font-bold text-white mb-2 leading-tight">{task.subject}</h4>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Processed: {new Date(task.createdAt).toLocaleDateString()}</p>
                        
                        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                          <div className="flex gap-6">
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Time</span>
                              <span className="text-sm font-black text-white">{task.duration}h</span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Level</span>
                              <span className="text-sm font-black text-white">{task.priority}</span>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl ${index === 0 ? 'bg-brand-500/20 text-brand-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            <CheckCircle2 size={24} />
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="col-span-full py-40 glass-card flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-slate-700 mb-8 border border-white/5">
                        <History size={48} />
                      </div>
                      <h4 className="text-2xl font-bold text-white mb-3">No Nodes in Stack</h4>
                      <p className="text-slate-400 max-w-sm px-10 text-lg">Completed tasks are pushed here for LIFO revision tracking. Start processing your queue.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {currentView === 'add' && (
            <motion.div 
              key="add"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-3xl mx-auto py-10"
            >
              <div className="mb-12 text-center">
                <h2 className="text-4xl font-bold text-white tracking-tight">Sync Study Node</h2>
                <p className="text-slate-400 mt-3 text-lg font-medium">Add parameters to the study queue for FIFO processing.</p>
              </div>

              <div className="glass-card p-12 border-white/10 shadow-indigo-900/20">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  addTask({
                    subject: formData.get('subject') as string,
                    priority: formData.get('priority') as Task['priority'],
                    deadline: formData.get('deadline') as string,
                    duration: Number(formData.get('duration')),
                  });
                }} className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="flex flex-col gap-3">
                      <label className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-1">Target Subject</label>
                      <input 
                        required
                        name="subject"
                        type="text" 
                        placeholder="e.g. Quantum Computing"
                        className="p-5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white/10 transition-all font-semibold outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-1">Priority Metric</label>
                      <div className="relative group">
                        <select 
                          name="priority"
                          className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-semibold appearance-none cursor-pointer"
                        >
                          <option value="Low" className="bg-slate-900 text-white">Low Complexity</option>
                          <option value="Medium" className="bg-slate-900 text-white">Medium Complexity</option>
                          <option value="High" className="bg-slate-900 text-white">High Complexity</option>
                        </select>
                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                          <CheckCircle2 size={18} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="flex flex-col gap-3">
                      <label className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-1">Expiry Date</label>
                      <input 
                        required
                        name="deadline"
                        type="date" 
                        className="p-5 bg-white/5 border border-white/10 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-semibold [color-scheme:dark]"
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-1">System Time (Hours)</label>
                      <input 
                        required
                        name="duration"
                        type="number" 
                        min="0.5"
                        step="0.5"
                        placeholder="2.5"
                        className="p-5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-semibold outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-10 border-t border-white/5 flex gap-6">
                    <button 
                      type="button"
                      onClick={() => setCurrentView('dashboard')}
                      className="flex-1 px-8 py-5 border border-white/10 rounded-2xl font-bold text-slate-400 hover:bg-white/5 transition-all active:scale-95 text-center uppercase tracking-widest"
                    >
                      Abort
                    </button>
                    <button 
                      type="submit"
                      className="flex-2 px-8 py-5 bg-brand-500 text-white rounded-2xl font-bold hover:bg-brand-400 transition-all shadow-2xl shadow-brand-500/40 active:scale-95 text-center uppercase tracking-widest"
                    >
                      Sync to Queue
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// Sub-components
function NavItem({ icon, label, active, onClick, count }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, count?: number }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center justify-between px-6 py-4 rounded-2xl transition-all w-full group overflow-hidden relative ${active ? 'sidebar-item-active' : 'hover:bg-white/5 text-slate-400 border border-transparent'}`}
    >
      <div className="flex items-center gap-4 relative z-10">
        <span className={`${active ? 'text-white' : 'group-hover:text-slate-200'} transition-colors`}>{icon}</span>
        <span className="text-[13px] font-bold tracking-tight">{label}</span>
      </div>
      {count !== undefined && count > 0 && (
        <span className={`text-[10px] px-2.5 py-0.5 rounded-lg font-black relative z-10 shadow-sm ${active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-400'}`}>
          {count}
        </span>
      )}
    </button>
  );
}

function StatCard({ label, value, unit = '', icon, color, trend }: { label: string, value: number, unit?: string, icon: React.ReactNode, color: string, trend?: string }) {
  return (
    <div className={`glass-card p-8 group overflow-hidden relative border-white/5 hover:border-white/20 hover:bg-white/10 transition-all cursor-default`}>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl ${color} border border-white/5 shadow-inner backdrop-blur-md`}>
          {icon}
        </div>
        {trend && <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl uppercase tracking-widest animate-pulse border border-emerald-500/10">{trend}</span>}
      </div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-black text-white">{value}</p>
        <span className="text-sm font-bold text-slate-500">{unit}</span>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-slate-500 gap-4 py-20">
      <div className="p-6 bg-white/5 rounded-full border border-white/5">
        <BarChart3 size={32} className="text-slate-600" />
      </div>
      <p className="text-sm italic font-medium">{message}</p>
    </div>
  );
}

