
import React from 'react';
import { PlanningState } from '../types';
import { Clock, Star, ListCheck, Pin, Link2 } from 'lucide-react';
import { PriorityStamp } from '../constants';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const DailyView: React.FC<Props> = ({ state, updateState }) => {
  const handlePriorityChange = (idx: number, val: string) => {
    updateState(prev => {
      const newP = [...prev.dailyPriorities];
      newP[idx] = val;
      return { ...prev, dailyPriorities: newP };
    });
  };

  const handleScheduleChange = (idx: number, activity: string) => {
    updateState(prev => {
      const newS = [...prev.schedule];
      newS[idx] = { ...newS[idx], activity };
      return { ...prev, schedule: newS };
    });
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-500">
      {/* Left Column: Priorities and Big Goals */}
      <div className="lg:col-span-5 space-y-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-4 right-4 rotate-12">
            <PriorityStamp />
          </div>
          <div className="flex items-center gap-3 mb-6">
            <Star className="text-yellow-400 fill-current" size={24} />
            <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">Top 5 Priorities for Today</h3>
          </div>
          <div className="space-y-4">
            {state.dailyPriorities.map((p, i) => (
              <div key={i} className="flex flex-col gap-1 group">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center font-bold text-xs shrink-0 group-focus-within:bg-indigo-600 group-focus-within:text-white transition-all">{i + 1}</span>
                  <input 
                    type="text" 
                    value={p}
                    onChange={(e) => handlePriorityChange(i, e.target.value)}
                    className="flex-1 border-b-2 border-slate-100 py-2 focus:border-indigo-500 outline-none font-medium text-slate-700 transition-all bg-transparent"
                    placeholder="Identify key output..."
                  />
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link2 size={12} className="text-slate-300" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between items-center">
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Strategy Check</span>
             <p className="text-[9px] text-slate-400 font-medium">Link priorities to weekly goals for maximum impact.</p>
          </div>
        </div>

        <div className="bg-indigo-50 p-8 rounded-3xl border-2 border-indigo-100 space-y-4 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Pin className="text-indigo-600" size={24} />
            <h3 className="text-xl font-black text-indigo-900 uppercase italic">Main Goals of the Day</h3>
          </div>
          <textarea 
            placeholder="What single thing will make today a victory?"
            className="w-full bg-white border border-indigo-200 rounded-2xl p-6 text-lg font-bold text-indigo-900 shadow-sm min-h-[200px] outline-none focus:ring-4 focus:ring-indigo-200 transition-all"
          />
        </div>

        <div className="bg-slate-800 p-8 rounded-3xl text-white shadow-lg relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
           <h4 className="font-bold text-xs uppercase tracking-[0.2em] text-indigo-400 mb-4 flex items-center gap-2">
             <ListCheck size={14} />
             Productivity Hack
           </h4>
           <p className="text-sm text-slate-300 leading-relaxed italic relative z-10">"Time-boxing isn't about filling every minute. It's about protecting the minutes that matter most. Block your deep work first."</p>
        </div>
      </div>

      {/* Right Column: Time Boxing Schedule */}
      <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col">
        <div className="bg-slate-50 p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="text-indigo-600" size={24} />
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Time Boxing Schedule</h3>
          </div>
          <div className="text-xs font-black text-slate-400 uppercase tracking-widest">March 25, {state.currentYear}</div>
        </div>
        
        <div className="flex-1 overflow-y-auto max-h-[800px] divide-y divide-slate-100 scrollbar-thin">
          {state.schedule.map((slot, i) => (
            <div key={i} className="flex group relative">
              <div className="w-24 px-4 py-4 bg-slate-50 text-[10px] font-black text-slate-400 border-r border-slate-100 flex items-center justify-center shrink-0 group-hover:bg-slate-100 transition-colors">
                {slot.time}
              </div>
              <div className="flex-1 p-2 flex items-center">
                <input 
                  type="text"
                  value={slot.activity}
                  onChange={(e) => handleScheduleChange(i, e.target.value)}
                  className="w-full h-full p-2 text-sm font-semibold text-slate-700 bg-transparent border-none outline-none group-hover:bg-indigo-50/50 transition-colors rounded placeholder:text-slate-300"
                  placeholder="Scheduled block..."
                />
                <div className="absolute right-4 opacity-0 group-hover:opacity-40 pointer-events-none">
                  <Clock size={14} className="text-slate-400" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-200">
           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Daily Notes & Observations</label>
           <textarea 
             className="w-full bg-white border border-slate-200 rounded-xl p-4 text-sm text-slate-600 min-h-[100px] outline-none focus:border-indigo-400 transition-all shadow-inner"
             placeholder="Jot down quick thoughts, calls to make, or things that pop up..."
           />
        </div>
      </div>
    </div>
  );
};

export default DailyView;
