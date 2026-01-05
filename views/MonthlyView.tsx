
import React from 'react';
import { PlanningState } from '../types';
import { Calendar, Briefcase, Link2, CheckCircle2, Circle, Lock } from 'lucide-react';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const MonthlyView: React.FC<Props> = ({ state, updateState }) => {
  const isAdmin = state.currentUser.role === 'Admin';

  const handleGoalChange = (id: string, text: string) => {
    if (!isAdmin) return;
    updateState(prev => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map(g => g.id === id ? { ...g, text } : g)
    }));
  };

  const handleDetailsChange = (id: string, details: string) => {
    if (!isAdmin) return;
    updateState(prev => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map(g => g.id === id ? { ...g, details } : g)
    }));
  };

  const handleParentChange = (id: string, parentId: string) => {
    if (!isAdmin) return;
    updateState(prev => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map(g => g.id === id ? { ...g, parentId } : g)
    }));
  };

  const toggleCompletion = (id: string) => {
    if (!isAdmin) return; // Only Admin can mark the master project as complete
    updateState(prev => ({
      ...prev,
      monthlyGoals: prev.monthlyGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g)
    }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-100 text-white">
            <Calendar size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight italic">Monthly Project Execution</h2>
            <p className="text-slate-500 font-medium tracking-tight">
              {isAdmin ? "Define core business & personal projects." : "Execute within the projects defined by leadership."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!isAdmin && (
             <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl text-[10px] font-black uppercase tracking-widest">
                <Lock size={12} /> Strategic Alignment Enforced
             </div>
          )}
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2">
            <Calendar size={18} className="text-indigo-600" />
            <span className="font-bold text-slate-700 uppercase tracking-wider text-sm">March {state.currentYear}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {state.monthlyGoals.map((goal, idx) => (
          <div key={goal.id} className={`bg-white rounded-2xl shadow-sm border ${goal.completed ? 'border-emerald-200' : 'border-slate-200'} overflow-hidden flex flex-col md:flex-row transition-all hover:border-indigo-200`}>
            <div className={`md:w-72 p-6 border-r border-slate-100 flex flex-col ${goal.completed ? 'bg-emerald-50/30' : 'bg-slate-50'}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Briefcase size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">Project {idx + 1}</span>
                </div>
                <div className="flex items-center gap-1 opacity-60">
                   <Link2 size={12} className="text-slate-400" />
                   <select 
                      disabled={!isAdmin}
                      value={goal.parentId || ''}
                      onChange={(e) => handleParentChange(goal.id, e.target.value)}
                      className="text-[9px] font-bold uppercase tracking-tighter bg-transparent border-none p-0 text-slate-400 outline-none cursor-pointer hover:text-indigo-600"
                    >
                      <option value="">{isAdmin ? 'Link Quarterly' : 'No Link'}</option>
                      {state.quarterlyGoals.map((qg, qidx) => (
                        <option key={qg.id} value={qg.id}>
                          {qg.text ? `Q${qidx + 1}: ${qg.text.substring(0, 15)}...` : `Quarterly Goal ${qidx + 1}`}
                        </option>
                      ))}
                    </select>
                </div>
              </div>
              <textarea
                readOnly={!isAdmin}
                value={goal.text}
                onChange={(e) => handleGoalChange(goal.id, e.target.value)}
                placeholder={isAdmin ? "High-level project title..." : "Project pending..."}
                className={`w-full border rounded-lg p-3 text-sm font-bold outline-none transition-all resize-none mb-4 ${goal.completed ? 'bg-white border-emerald-100 text-slate-500 line-through' : 'bg-white border-slate-200 text-slate-800'} ${isAdmin ? 'focus:border-indigo-500' : ''}`}
              />
              
              {goal.parentId && (
                 <div className="mb-4 px-2 py-1 bg-white border border-slate-100 rounded text-[9px] font-bold text-slate-400 uppercase tracking-tight truncate">
                   Alignment: {state.quarterlyGoals.find(q => q.id === goal.parentId)?.text || 'Strategic Chunk'}
                 </div>
              )}

              <div className="mt-auto pt-4 flex items-center justify-between">
                 <button 
                  disabled={!isAdmin}
                  onClick={() => toggleCompletion(goal.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${goal.completed ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-200 text-slate-400 hover:border-indigo-200'} ${!isAdmin ? 'cursor-not-allowed opacity-50' : ''}`}
                 >
                   {goal.completed ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                   {goal.completed ? 'Achieved' : 'Finalize'}
                 </button>
                 <div className="flex flex-col items-end">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Impact</div>
                    <div className={`h-1.5 w-16 rounded-full overflow-hidden ${goal.completed ? 'bg-emerald-100' : 'bg-slate-200'}`}>
                        <div className={`h-full transition-all duration-700 ${goal.completed ? 'bg-emerald-500 w-full' : 'bg-indigo-500 w-0'}`}></div>
                    </div>
                 </div>
              </div>
            </div>
            
            <div className={`flex-1 p-6 bg-white ${goal.completed ? 'opacity-50' : ''}`}>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Operational Brief / Milestones</span>
                {!isAdmin && <Lock size={10} />}
              </div>
              <textarea
                readOnly={!isAdmin}
                value={goal.details}
                onChange={(e) => handleDetailsChange(goal.id, e.target.value)}
                placeholder={isAdmin ? "List major milestones and critical dates..." : "Read-only brief from strategy lead."}
                className={`w-full border border-slate-100 rounded-xl p-4 text-slate-700 text-sm outline-none transition-all min-h-[120px] resize-none ${isAdmin ? 'bg-slate-50 focus:bg-white focus:border-indigo-500' : 'bg-slate-50/50 cursor-default'}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MonthlyView;
