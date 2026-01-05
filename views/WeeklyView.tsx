
import React, { useState } from 'react';
import { PlanningState, Goal } from '../types';
import { ListTodo, Brain, CheckSquare, CalendarDays, Link2, Plus, Trash2, Lock, Target, Zap } from 'lucide-react';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const WeeklyView: React.FC<Props> = ({ state, updateState }) => {
  const [activeTab, setActiveTab] = useState<'brainstorm' | 'selection' | 'timeline'>('brainstorm');
  const isAdmin = state.currentUser.role === 'Admin';

  // State for weekly local planning if not in global state
  const [weeklyLocalGoals, setWeeklyLocalGoals] = useState<Partial<Goal>[]>(
    Array.from({ length: 3 }, () => ({ text: '', parentId: '', completed: false }))
  );

  const updateLocalGoal = (idx: number, updates: Partial<Goal>) => {
    const newGoals = [...weeklyLocalGoals];
    newGoals[idx] = { ...newGoals[idx], ...updates };
    setWeeklyLocalGoals(newGoals);
    // In a real app, this would sync to updateState
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Alignment Header */}
      <div className="bg-indigo-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <CalendarDays size={28} className="text-indigo-400" />
            <h2 className="text-3xl font-black uppercase italic tracking-tighter">Weekly Execution Protocol</h2>
          </div>
          <p className="text-indigo-200 max-w-lg">
            Bridge the gap between Monthly Projects and Daily Action. 
            All weekly goals must pull from the <span className="text-white font-bold underline">Monthly Strategy</span>.
          </p>
        </div>
        <div className="relative z-10 flex flex-col items-end gap-2">
          <div className="px-4 py-2 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-md flex items-center gap-2">
            <Target size={14} className="text-indigo-300" />
            <span className="text-[10px] font-black uppercase tracking-widest">Aligning with March {state.currentYear}</span>
          </div>
          {!isAdmin && <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Context: Employee Execution</span>}
        </div>
        <Zap className="absolute -right-8 -bottom-8 w-64 h-64 text-white opacity-5 rotate-12" />
      </div>

      {/* Step Navigation */}
      <div className="flex items-center justify-center p-2 bg-white rounded-3xl shadow-sm border border-slate-200 gap-2">
        <button 
          onClick={() => setActiveTab('brainstorm')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 rounded-2xl transition-all ${activeTab === 'brainstorm' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Brain size={18} />
          <span className="font-bold text-sm uppercase tracking-tight">01. Brainstorm</span>
          <span className="ml-2 text-[10px] opacity-60 bg-black/20 px-1.5 py-0.5 rounded">10m</span>
        </button>
        <button 
          onClick={() => setActiveTab('selection')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 rounded-2xl transition-all ${activeTab === 'selection' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <CheckSquare size={18} />
          <span className="font-bold text-sm uppercase tracking-tight">02. Top 3 Selection</span>
          <span className="ml-2 text-[10px] opacity-60 bg-black/20 px-1.5 py-0.5 rounded">10m</span>
        </button>
        <button 
          onClick={() => setActiveTab('timeline')}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 rounded-2xl transition-all ${activeTab === 'timeline' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <CalendarDays size={18} />
          <span className="font-bold text-sm uppercase tracking-tight">03. High-Performance Timeline</span>
          <span className="ml-2 text-[10px] opacity-60 bg-black/20 px-1.5 py-0.5 rounded">10m</span>
        </button>
      </div>

      {activeTab === 'brainstorm' && (
        <div className="grid md:grid-cols-12 gap-8 animate-in slide-in-from-bottom-4 duration-300">
          <div className="md:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
               <h3 className="text-xl font-black text-slate-800 uppercase italic">Monthly Context</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b pb-2">Admin Projects for this Month:</p>
               <div className="space-y-3">
                 {state.monthlyGoals.map((mg, i) => mg.text && (
                   <div key={mg.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                      <span className="text-xs font-bold text-slate-700">{mg.text}</span>
                   </div>
                 ))}
                 {!state.monthlyGoals.some(g => g.text) && <p className="text-xs text-slate-400 italic">No monthly projects defined.</p>}
               </div>
            </div>
          </div>
          <div className="md:col-span-8 bg-indigo-950 p-8 rounded-[2.5rem] text-white shadow-2xl space-y-6 relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-2xl font-black text-white uppercase italic mb-2">Open Brainstorm List</h3>
              <p className="text-indigo-300 text-sm">Dump every operational task. Clear the mental cache before prioritizing.</p>
              <div className="space-y-4 mt-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="flex items-center gap-4 group">
                    <span className="text-indigo-500 font-black text-sm w-4">{i}</span>
                    <input type="text" className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:bg-white/10 focus:ring-4 focus:ring-indigo-900 outline-none transition-all placeholder:text-indigo-800" placeholder="Operational task or milestone..." />
                  </div>
                ))}
              </div>
            </div>
            <Brain size={120} className="absolute -right-10 -bottom-10 text-white opacity-5" />
          </div>
        </div>
      )}

      {activeTab === 'selection' && (
        <div className="space-y-8 animate-in zoom-in-95 duration-300">
           <div className="text-center">
             <h3 className="text-2xl font-black text-slate-800 uppercase italic">Strategic Distillation</h3>
             <p className="text-slate-400 text-sm">Select the 3 most impactful moves for this specific week.</p>
           </div>
           <div className="grid md:grid-cols-3 gap-8">
            {weeklyLocalGoals.map((goal, idx) => (
              <div key={idx} className="bg-white p-8 rounded-[2.5rem] border-t-8 border-indigo-600 shadow-xl space-y-6 relative group">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-3xl font-black text-indigo-600 leading-none">0{idx + 1}</span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Weekly Pillar</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link2 size={14} className="text-indigo-400" />
                    <select 
                      value={goal.parentId || ''}
                      onChange={(e) => updateLocalGoal(idx, { parentId: e.target.value })}
                      className="text-[10px] font-black uppercase tracking-tight bg-slate-50 border-none rounded-xl px-3 py-2 text-slate-600 outline-none cursor-pointer hover:bg-indigo-50 transition-all"
                    >
                      <option value="">Link Monthly Goal</option>
                      {state.monthlyGoals.map((mg, midx) => (
                        <option key={mg.id} value={mg.id}>
                          {mg.text ? `Project ${midx + 1}: ${mg.text.substring(0, 15)}...` : `Project ${midx + 1}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <textarea 
                  value={goal.text}
                  onChange={(e) => updateLocalGoal(idx, { text: e.target.value })}
                  placeholder="The non-negotiable weekly objective..." 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-sm font-bold text-slate-800 outline-none focus:bg-white focus:border-indigo-500 h-28 resize-none shadow-inner"
                />
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ListTodo size={12} /> Milestone Breakdown
                  </label>
                  <textarea 
                    placeholder="Associated steps for this pillar..." 
                    className="w-full bg-slate-50 border-slate-100 border p-4 rounded-2xl text-[11px] font-medium text-slate-600 h-32 resize-none outline-none focus:bg-white focus:border-indigo-500 shadow-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl animate-in fade-in duration-500">
           <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-black text-slate-800 uppercase italic">Execution Timeline</h3>
                <p className="text-slate-500 text-sm">Lock in Focus Blocks for your 3 Strategic Pillars.</p>
              </div>
              <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Protects Strategy Integrity
              </div>
           </div>
           
           <div className="overflow-x-auto rounded-3xl border border-slate-100">
             <table className="w-full border-collapse">
               <thead>
                 <tr>
                   <th className="p-5 border-b border-r border-slate-100 bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Pillar / Block</th>
                   {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                     <th key={day} className="p-5 border-b border-r border-slate-100 bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{day}</th>
                   ))}
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {[1, 2, 3, 4, 5].map(row => (
                   <tr key={row} className="hover:bg-slate-50 transition-colors">
                     <td className="p-4 border-r border-slate-100 w-48 bg-slate-50/50">
                        <input type="text" className="w-full p-2 text-xs border-none outline-none font-black text-indigo-900 bg-transparent uppercase tracking-tight" placeholder={`Strategic Block ${row}...`} />
                     </td>
                     {['mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map(day => (
                        <td key={day} className="p-3 border-r border-slate-100 min-w-[140px]">
                           <textarea className="w-full p-3 text-[10px] border-none outline-none bg-indigo-50/30 rounded-2xl resize-none font-medium text-indigo-700 focus:bg-indigo-50 focus:ring-2 focus:ring-indigo-100 transition-all" rows={4} placeholder="Activities..." />
                        </td>
                     ))}
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      )}
    </div>
  );
};

export default WeeklyView;
