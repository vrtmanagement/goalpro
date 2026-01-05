
import React from 'react';

export const HOURS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
  "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM",
  "09:00 PM", "10:00 PM", "11:00 PM"
];

export const BrandingLogo = () => (
  <div className="flex items-center gap-2">
    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-700 flex items-center justify-center rounded-lg shadow-lg">
      <span className="text-white font-black text-xl tracking-tighter">GP</span>
    </div>
    <div className="flex flex-col leading-none">
      <span className="text-sm font-black text-slate-800 tracking-tight uppercase italic">GoalPro</span>
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Performance architecture</span>
    </div>
  </div>
);

export const PriorityStamp = () => (
  <div className="border-4 border-red-600 rounded-full px-4 py-1 inline-flex items-center justify-center -rotate-12 opacity-80 select-none pointer-events-none">
    <span className="text-red-600 font-black text-xs uppercase tracking-widest">Priority</span>
  </div>
);
