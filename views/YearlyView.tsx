
import React, { useState } from 'react';
import { PlanningState, Goal } from '../types';
import { Target, Info, CheckCircle2, Layers, Activity, Edit3, Lock, ShieldCheck } from 'lucide-react';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const YearlyView: React.FC<Props> = ({ state, updateState }) => {
  const [isEditingYear, setIsEditingYear] = useState(false);
  const isAdmin = state.currentUser.role === 'Admin';

  const handleGoalChange = (id: string, text: string) => {
    if (!isAdmin) return;
    updateState(prev => ({
      ...prev,
      yearlyGoals: prev.yearlyGoals.map(g => g.id === id ? { ...g, text } : g)
    }));
  };

  const handleYearChange = (newYear: number) => {
    if (!isAdmin) return;
    updateState(prev => ({ ...prev, currentYear: newYear }));
    setIsEditingYear(false);
  };

  const getGoalData = (yearlyGoalId: string) => {
    const children = state.quarterlyGoals.filter(q => q.parentId === yearlyGoalId);
    if (children.length === 0) return { progress: 0, childCount: 0 };
    const totalProgress = children.reduce((acc, q) => {
      const grandchildren = state.monthlyGoals.filter(m => m.parentId === q.id);
      if (grandchildren.length === 0) return acc + (q.completed ? 100 : 0);
      const completedGrandchildren = grandchildren.filter(m => m.completed).length;
      return acc + (completedGrandchildren / grandchildren.length) * 100;
    }, 0);
    return { progress: Math.round(totalProgress / children.length), childCount: children.length };
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="bg-slate-900 p-16 rounded-[4rem] text-white relative overflow-hidden shadow-2xl border border-white/5">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              {isEditingYear && isAdmin ? (
                <div className="flex items-center gap-4">
                  <input 
                    type="number" autoFocus defaultValue={state.currentYear}
                    onBlur={(e) => handleYearChange(parseInt(e.target.value) || state.currentYear)}
                    onKeyDown={(e) => e.key === 'Enter' && handleYearChange(parseInt((e.target as HTMLInputElement).value) || state.currentYear)}
                    className="bg-white/10 border border-white/20 rounded-3xl px-8 py-4 text-6xl font-black uppercase italic tracking-tighter outline-none focus:bg-white/20 transition-all w-48 shadow-inner"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-6">
                  <h2 className="text-7xl font-black uppercase tracking-tighter italic leading-none">
                    {state.currentYear} <span className="text-indigo-400">Vision</span>
                  </h2>
                  {isAdmin ? <button onClick={() => setIsEditingYear(true)} className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all"><Edit3 size={24} className="text-indigo-300" /></button> : <Lock size={24} className="opacity-30" />}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 px-6 py-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full w-fit">
               <ShieldCheck size={16} className="text-indigo-400" />
               <span className="text-[11px] font-black uppercase tracking-[0.4em] text-indigo-300">Strategic Anchors (Fixed)</span>
            </div>
            <p className="text-slate-400 max-w-xl text-xl leading-relaxed font-medium italic">
              These pillars are the absolute non-negotiables. They form the core architecture of your legacy.
            </p>
          </div>
          <div className="shrink-0">
             <div className="w-40 h-40 rounded-[3rem] border-4 border-indigo-500/30 flex items-center justify-center text-indigo-500/20 rotate-12">
                <Target size={120} />
             </div>
          </div>
        </div>
        <Target className="absolute -right-20 -bottom-20 w-[400px] h-[400px] text-indigo-600 opacity-5 rotate-12" />
      </div>

      <div className="grid grid-cols-1 gap-10">
        {state.yearlyGoals.map((goal, idx) => {
          const { progress, childCount } = getGoalData(goal.id);
          return (
            <div key={goal.id} className="bg-white rounded-[4rem] shadow-sm border border-slate-200 overflow-hidden hover:shadow-2xl transition-all group flex flex-col md:flex-row relative">
              <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600 transition-all duration-500 group-hover:w-4"></div>
              
              <div className="md:w-96 p-12 bg-slate-50/50 border-r border-slate-100 flex flex-col justify-between space-y-10">
                <div className="space-y-6">
                  <div className="w-20 h-20 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center font-black text-4xl shadow-2xl italic group-hover:scale-110 transition-transform">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 uppercase tracking-tighter text-2xl italic leading-none">Strategic Pillar</h3>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3">{childCount} Linked 90-Day Sprints</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.4em] italic">{progress}% Integrity</span>
                  </div>
                  <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden shadow-inner border border-slate-100 p-1">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(99,102,241,0.4)]" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>

              <div className="flex-1 p-12 flex flex-col">
                <div className="flex items-center justify-between mb-8">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">Command Definition</span>
                   {!isAdmin && <div className="p-3 bg-slate-100 rounded-xl"><Lock size={16} className="text-slate-300"/></div>}
                </div>
                <textarea
                  readOnly={!isAdmin}
                  value={goal.text}
                  onChange={(e) => handleGoalChange(goal.id, e.target.value)}
                  placeholder={isAdmin ? "Architect the objective..." : "Waiting for leadership anchor..."}
                  className={`w-full bg-transparent p-4 text-4xl font-black italic tracking-tighter transition-all outline-none min-h-[180px] resize-none leading-tight ${isAdmin ? 'text-slate-900 focus:text-indigo-600' : 'text-slate-400 cursor-default'}`}
                />
                <div className="mt-auto pt-10 border-t border-slate-50 flex items-center gap-6">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Objective</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <Activity size={14} className="text-indigo-400" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Sync Engaged</span>
                   </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default YearlyView;
