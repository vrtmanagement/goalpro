
import React from 'react';
import { PlanningState } from '../types';
import { BarChart3, Link2, CheckCircle2, Target, Boxes, Lock } from 'lucide-react';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const QuarterlyView: React.FC<Props> = ({ state, updateState }) => {
  const isAdmin = state.currentUser.role === 'Admin';

  const handleGoalChange = (id: string, text: string) => {
    if (!isAdmin) return;
    updateState(prev => ({
      ...prev,
      quarterlyGoals: prev.quarterlyGoals.map(g => g.id === id ? { ...g, text } : g)
    }));
  };

  const handleParentChange = (id: string, parentId: string) => {
    if (!isAdmin) return;
    updateState(prev => ({
      ...prev,
      quarterlyGoals: prev.quarterlyGoals.map(g => g.id === id ? { ...g, parentId } : g)
    }));
  };

  const getProgressData = (quarterId: string) => {
    const children = state.monthlyGoals.filter(m => m.parentId === quarterId);
    if (children.length === 0) return { progress: 0, count: 0 };
    const completedCount = children.filter(m => m.completed).length;
    return {
      progress: Math.round((completedCount / children.length) * 100),
      count: children.length
    };
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="bg-slate-800 p-10 rounded-3xl text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-1 uppercase italic tracking-tighter">90-Day Sprints</h2>
          <p className="text-slate-400 max-w-md">
            {isAdmin 
              ? "Break your yearly vision into executable quarterly chunks." 
              : "Execute within the strategic quarters defined by leadership."}
          </p>
        </div>
        {!isAdmin && (
          <div className="absolute top-4 right-4 bg-white/10 px-3 py-1.5 rounded-xl flex items-center gap-2 border border-white/10 backdrop-blur-sm">
            <Lock size={12} className="text-indigo-300" />
            <span className="text-[9px] font-black uppercase tracking-widest text-indigo-200">View Only Mode</span>
          </div>
        )}
        <BarChart3 className="absolute -right-4 -bottom-4 text-slate-700 w-48 h-48 opacity-40 rotate-12" />
      </div>

      <div className="grid gap-8">
        {state.quarterlyGoals.map((goal, idx) => {
          const { progress, count } = getProgressData(goal.id);
          const parentGoal = state.yearlyGoals.find(y => y.id === goal.parentId);
          
          return (
            <div key={goal.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 group transition-all hover:shadow-xl">
               <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center gap-5">
                    <span className="text-5xl font-black text-slate-100 group-hover:text-indigo-50 transition-colors select-none">Q{idx + 1}</span>
                    <div>
                      <h4 className="font-black text-slate-800 uppercase tracking-tight text-lg italic">Sprint Focus</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Link2 size={12} className="text-indigo-500" />
                        <select 
                          disabled={!isAdmin}
                          value={goal.parentId || ''}
                          onChange={(e) => handleParentChange(goal.id, e.target.value)}
                          className={`text-[10px] font-bold uppercase tracking-widest rounded-lg px-3 py-1.5 outline-none transition-colors ${isAdmin ? 'bg-slate-50 hover:bg-indigo-50 cursor-pointer text-slate-600' : 'bg-slate-50 text-slate-400 cursor-not-allowed'}`}
                        >
                          <option value="">{isAdmin ? 'Link to Yearly Anchor' : 'No Anchor Linked'}</option>
                          {state.yearlyGoals.map((yg, yidx) => (
                            <option key={yg.id} value={yg.id}>
                              {yg.text ? `Anchor ${yidx + 1}: ${yg.text.substring(0, 25)}...` : `Anchor ${yidx + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center min-w-[140px]">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{progress}% Progress</span>
                    <div className="w-full h-3 bg-white rounded-full overflow-hidden shadow-inner border border-slate-100">
                      <div 
                        className="h-full bg-emerald-500 transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(16,185,129,0.4)]" 
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <span className="mt-2 text-[9px] font-bold text-slate-400 uppercase">{count} Monthly Sub-goals</span>
                  </div>
               </div>
               
               <textarea
                  readOnly={!isAdmin}
                  value={goal.text}
                  onChange={(e) => handleGoalChange(goal.id, e.target.value)}
                  placeholder={isAdmin ? `What is the single most important output for Q${idx + 1}?` : "Awaiting strategy focus from admin..."}
                  className={`w-full border-2 rounded-2xl p-6 text-xl font-bold transition-all outline-none resize-none min-h-[140px] ${isAdmin ? 'bg-slate-50/50 border-slate-100 focus:border-indigo-400 focus:bg-white text-slate-700' : 'bg-slate-50 border-transparent text-slate-400'}`}
               />

               {parentGoal && (
                 <div className="mt-6 flex items-center gap-3 px-4 py-2 bg-indigo-50/50 rounded-xl border border-indigo-100">
                   <Target size={14} className="text-indigo-600" />
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Supports Yearly Anchor</span>
                      <span className="text-xs font-bold text-indigo-900 truncate max-w-md">
                        {parentGoal.text || `Anchor Goal ${state.yearlyGoals.indexOf(parentGoal) + 1}`}
                      </span>
                   </div>
                 </div>
               )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuarterlyView;
