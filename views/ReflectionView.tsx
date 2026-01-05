
import React from 'react';
import { PlanningState } from '../types';
import { BrainCircuit, Zap, AlertCircle, Sparkles, Send } from 'lucide-react';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const ReflectionView: React.FC<Props> = ({ state, updateState }) => {
  const handleChange = (key: keyof typeof state.reflection, val: string) => {
    updateState(prev => ({
      ...prev,
      reflection: { ...prev.reflection, [key]: val }
    }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header Strip */}
      <div className="bg-indigo-950 text-white p-4 rounded-xl flex items-center justify-center gap-4 text-xs font-black uppercase tracking-[0.3em]">
        <span>Prioritization through Reflection</span>
        <div className="h-1 w-12 bg-indigo-500 rounded-full"></div>
        <span>The Most Powerful Tool</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Main Content Block */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
            <h2 className="text-3xl font-black text-slate-800 uppercase italic flex items-center gap-3">
              Daily Reflection Tool
              <Sparkles className="text-indigo-600" size={24} />
            </h2>

            <ReflectionField 
              label="What good I accomplished today + did I accomplish what I wanted?"
              helper="Progress = Motivating Factor"
              value={state.reflection.accomplishments}
              onChange={(v) => handleChange('accomplishments', v)}
              icon={<Zap className="text-green-500" size={20} />}
            />

            <ReflectionField 
              label="What wrong I did + what I can learn + how to prevent it"
              value={state.reflection.mistakes}
              onChange={(v) => handleChange('mistakes', v)}
              icon={<AlertCircle className="text-red-500" size={20} />}
            />

            <ReflectionField 
              label="What I forgot to do + how to avoid it next time"
              value={state.reflection.forgotten}
              onChange={(v) => handleChange('forgotten', v)}
              icon={<AlertCircle className="text-amber-500" size={20} />}
            />

            <ReflectionField 
              label="Identify tasks/times when you were very energized"
              value={state.reflection.energyPeaks}
              onChange={(v) => handleChange('energyPeaks', v)}
              icon={<BrainCircuit className="text-indigo-500" size={20} />}
            />

            <div className="bg-indigo-50 p-6 rounded-2xl border-2 border-indigo-100">
               <label className="flex items-center gap-2 text-sm font-black text-indigo-900 uppercase tracking-widest mb-3">
                 <PinIcon className="text-indigo-600" />
                 Highlight/Prioritize Big Rocks of Tomorrow
               </label>
               <textarea 
                 value={state.reflection.bigRocksTomorrow}
                 onChange={(e) => handleChange('bigRocksTomorrow', e.target.value)}
                 className="w-full bg-white border border-indigo-200 rounded-xl p-4 text-sm focus:ring-4 focus:ring-indigo-100 outline-none h-32"
                 placeholder="List the non-negotiables for the next day..."
               />
            </div>
          </div>
        </div>

        {/* Sidebar Tips & Bonus Habits */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-6">
            <h3 className="text-xl font-black uppercase italic text-indigo-400">Professional Only</h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-500 flex items-center justify-center text-xl font-black">20-30</div>
              <p className="text-xs font-bold uppercase tracking-widest">Minutes Daily <br/> Reflection</p>
            </div>
            <div className="h-px bg-white/10 w-full"></div>
            <h3 className="text-xl font-black uppercase italic text-pink-400">Professional + Personal</h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full border-4 border-pink-500 flex items-center justify-center text-xl font-black">45</div>
              <p className="text-xs font-bold uppercase tracking-widest">Minutes for <br/> Best Results</p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-black uppercase italic text-slate-800">Bonus Habits</h3>
            <ul className="space-y-4">
              <HabitItem text="Think about next day's activities at least twice before bed." />
              <HabitItem text="Review the day in your mind at least a couple of times before bed." />
              <HabitItem text="Send a thank you email to someone (including yourself) — gratitude for positivity/growth." />
            </ul>
            <button className="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-bold uppercase text-xs shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">
              <Send size={16} />
              Finalize Log
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReflectionField = ({ label, helper, value, onChange, icon }: any) => (
  <div className="space-y-2">
    <label className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-widest">
      {icon}
      {label}
    </label>
    {helper && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-7">({helper})</p>}
    <textarea 
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm text-slate-600 focus:bg-white focus:border-indigo-500 transition-all outline-none h-28 resize-none"
      placeholder="Capture your thoughts..."
    />
  </div>
);

const HabitItem = ({ text }: { text: string }) => (
  <li className="flex gap-3 text-xs text-slate-600 font-medium leading-relaxed">
    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5"></div>
    {text}
  </li>
);

const PinIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="17" x2="12" y2="22"></line>
    <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17z"></path>
  </svg>
);

export default ReflectionView;
