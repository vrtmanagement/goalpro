import React, { useState } from 'react';
import { PlanningState, WorkspaceTask } from '../types';
// Added Diamond to the imports from lucide-react to fix missing reference error
import { Target, Calendar, Clock, BarChart3, TrendingUp, Award, Users, CheckCircle2, Zap, User, Sparkles, Diamond } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

interface Props {
  state: PlanningState;
}

const DashboardView: React.FC<Props> = ({ state }) => {
  const [viewScope, setViewScope] = useState<'individual' | 'team'>('individual');

  const allTasks: WorkspaceTask[] = state.workspaces.flatMap(ws => 
    ws.projects.flatMap(p => p.tasks)
  );

  const myTasks = allTasks.filter(t => t.assigneeId === state.currentUser.id);
  
  const currentScopeTasks = viewScope === 'individual' ? myTasks : allTasks;

  const completedCount = currentScopeTasks.filter(t => t.status === 'done').length;
  const totalCount = currentScopeTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const teamStats = state.team.map(member => {
    const memberTasks = allTasks.filter(t => t.assigneeId === member.id);
    const completedTasks = memberTasks.filter(t => t.status === 'done');
    return {
      name: member.name.split(' ')[0],
      tasks: memberTasks.length,
      completed: completedTasks.length,
      rate: memberTasks.length > 0 ? Math.round((completedTasks.length / memberTasks.length) * 100) : 0
    };
  });

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <div className="h-1 w-6 bg-indigo-600 rounded-full"></div>
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Strategic Performance Hub</span>
           </div>
          <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter italic leading-none">Command Center</h2>
          <p className="text-slate-500 font-medium text-lg mt-2">Elite visibility and operational velocity via GoalPro OS.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white p-2.5 rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50">
           <button 
            onClick={() => setViewScope('individual')}
            className={`flex items-center gap-3 px-8 py-3 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all ${viewScope === 'individual' ? 'bg-slate-950 text-white shadow-2xl' : 'text-slate-400 hover:text-indigo-600'}`}
           >
             <User size={16} /> Individual Impact
           </button>
           <button 
            onClick={() => setViewScope('team')}
            className={`flex items-center gap-3 px-8 py-3 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all ${viewScope === 'team' ? 'bg-slate-950 text-white shadow-2xl' : 'text-slate-400 hover:text-indigo-600'}`}
           >
             <Users size={16} /> Group Dynamics
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard icon={<CheckCircle2 className="text-emerald-500" />} label="Tasks Cleared" value={completedCount} sub={`${viewScope === 'individual' ? 'Personal' : 'Team'} Pipeline`} color="bg-emerald-50" />
        <StatCard icon={<TrendingUp className="text-indigo-600" />} label="Total Scope" value={currentScopeTasks.length} sub="Planned Ops" color="bg-indigo-50" />
        <StatCard icon={<Award className="text-violet-600" />} label="Critical Path" value={currentScopeTasks.filter(t => t.priority === 'high').length} sub="High Stakes" color="bg-violet-50" />
        <StatCard icon={<Zap className="text-amber-500" />} label="OS Velocity" value={`${progressPercent}%`} sub="Performance Rating" color="bg-amber-50" />
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 text-indigo-500/5 rotate-12">
             <Sparkles size={120} />
          </div>
          <div className="flex items-center justify-between mb-10 relative z-10">
            <div>
               <h3 className="text-2xl font-black text-slate-900 uppercase italic">Execution Matrix</h3>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Real-time team throughput benchmarks</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-100">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Global Live Feed</span>
            </div>
          </div>
          <div className="h-[350px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', fontWeight: 800}} />
                <Bar dataKey="rate" fill="#6366f1" radius={[12, 12, 0, 0]} barSize={60} name="Velocity %">
                  {teamStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.rate > 80 ? '#10b981' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden flex flex-col group">
           <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
           <div className="relative z-10 flex-1">
             <div className="flex items-center justify-between mb-8">
               <h3 className="text-xl font-black uppercase italic tracking-tighter">Strategic Ops</h3>
               <div className="w-8 h-8 rounded-full border-2 border-white/10 flex items-center justify-center">
                  <Target size={14} className="text-indigo-400" />
               </div>
             </div>
             <div className="space-y-6">
               {currentScopeTasks.slice(-6).reverse().map((task, i) => (
                 <div key={i} className="flex items-center justify-between group/item">
                   <div className="flex items-center gap-4">
                     <div className={`w-3 h-3 rounded-full ${task.status === 'done' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]'} transition-all group-hover/item:scale-125`}></div>
                     <span className="font-bold text-sm truncate max-w-[160px] text-slate-200 group-hover/item:text-white transition-colors">{task.title}</span>
                   </div>
                   <span className="text-[9px] font-black text-slate-500 uppercase italic">{task.status}</span>
                 </div>
               ))}
               {currentScopeTasks.length === 0 && (
                 <p className="text-slate-600 text-xs italic text-center py-10 uppercase tracking-widest">No active operational units</p>
               )}
             </div>
           </div>
           <div className="mt-8 pt-8 border-t border-white/5 relative z-10">
              <button className="w-full py-4 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all">
                 System Audit Log
              </button>
           </div>
           <Diamond className="absolute -right-12 -bottom-12 w-48 h-48 text-white opacity-5 rotate-45" />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, sub, color }: any) => (
  <div className={`bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 flex items-start gap-6 transition-all hover:shadow-2xl hover:border-indigo-500 group`}>
    <div className={`p-4 ${color} rounded-2xl group-hover:scale-110 transition-transform`}>{icon}</div>
    <div className="flex flex-col">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{label}</p>
      <p className="text-3xl font-black text-slate-900 italic tracking-tighter leading-none">{value}</p>
      <p className="text-[10px] font-bold text-slate-500 uppercase mt-2">{sub}</p>
    </div>
  </div>
);

export default DashboardView;