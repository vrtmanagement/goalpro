
import React, { useState } from 'react';
import { PlanningState, ProfileData, TeamMember, UserRole } from '../types';
import { 
  User, Shield, Briefcase, Heart, 
  FileText, Phone, CreditCard, CheckCircle2,
  Camera, Image as ImageIcon, Globe, MapPin,
  Linkedin, Github, Twitter, Award, 
  GraduationCap, Mail, MessageSquare, Save,
  UserPlus, ShieldAlert, Trash2, Power, Edit, Settings
} from 'lucide-react';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

type TabKey = 'A' | 'B' | 'ADMIN' | 'G' | 'H';

const ProfileView: React.FC<Props> = ({ state, updateState }) => {
  const [activeTab, setActiveTab] = useState<TabKey>(state.currentUser.role === 'Admin' ? 'ADMIN' : 'A');

  const isAdmin = state.currentUser.role === 'Admin';

  const handleChange = (key: keyof ProfileData, value: any) => {
    updateState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        [key]: value
      }
    }));
  };

  const tabs = [
    { key: 'A', label: 'Basic Setup', icon: <User size={18}/> },
    { key: 'B', label: 'Identity', icon: <ImageIcon size={18}/> },
    ...(isAdmin ? [{ key: 'ADMIN', label: 'Admin Portal', icon: <Shield size={18} className="text-amber-400"/> }] : []),
    { key: 'G', label: 'Verification', icon: <Shield size={18}/> },
    { key: 'H', label: 'Monetization', icon: <CreditCard size={18}/> },
  ];

  const renderTabContent = () => {
    const profile = state.profile;

    switch (activeTab) {
      case 'ADMIN':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-800">Provisioning Command</h3>
                  <p className="text-slate-500 text-sm">Manage enterprise access and security roles.</p>
               </div>
               <button 
                onClick={() => {
                  const name = prompt("Employee Name:");
                  const email = prompt("Employee Email:");
                  const role = prompt("Role (Admin / Employee):") as UserRole;
                  if (!name || !email) return;
                  const newMember: TeamMember = {
                    id: `u-${Date.now()}`,
                    name,
                    email,
                    role: role === 'Admin' ? 'Admin' : 'Employee',
                    avatar: `https://i.pravatar.cc/150?u=${Date.now()}`,
                    status: 'Active'
                  };
                  updateState(prev => ({ ...prev, team: [...prev.team, newMember] }));
                }}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
               >
                 <UserPlus size={18} /> Provision New Account
               </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
               <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Talent</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Authority</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {state.team.map(member => (
                      <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <img src={member.avatar} className="w-10 h-10 rounded-full border border-slate-200" alt={member.name} />
                            <div>
                               <div className="font-bold text-slate-800">{member.name}</div>
                               <div className="text-[10px] text-slate-400 font-medium">{member.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                           <select 
                            value={member.role}
                            onChange={(e) => {
                              const newRole = e.target.value as UserRole;
                              updateState(prev => ({
                                ...prev,
                                team: prev.team.map(m => m.id === member.id ? { ...m, role: newRole } : m)
                              }));
                            }}
                            className="bg-slate-100 border-none rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-600 outline-none"
                           >
                             <option value="Admin">Admin</option>
                             <option value="Employee">Employee</option>
                             <option value="Leader">Leader</option>
                           </select>
                        </td>
                        <td className="px-8 py-5">
                           <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${member.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                             <div className={`w-1.5 h-1.5 rounded-full ${member.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                             {member.status}
                           </div>
                        </td>
                        <td className="px-8 py-5 text-right">
                           <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => {
                                  updateState(prev => ({
                                    ...prev,
                                    team: prev.team.map(m => m.id === member.id ? { ...m, status: m.status === 'Active' ? 'Inactive' : 'Active' } : m)
                                  }));
                                }}
                                title="Toggle Access"
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100"
                              >
                                <Power size={16} />
                              </button>
                              <button 
                                onClick={() => {
                                  if (confirm(`Delete account for ${member.name}?`)) {
                                    updateState(prev => ({ ...prev, team: prev.team.filter(m => m.id !== member.id) }));
                                  }
                                }}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100"
                              >
                                <Trash2 size={16} />
                              </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          </div>
        );
      case 'A':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="First Name" value={profile.firstName} onChange={v => handleChange('firstName', v)} />
              <FormField label="Last Name" value={profile.lastName} onChange={v => handleChange('lastName', v)} />
              <FormField label="Full Name / Display Name" value={profile.displayName} onChange={v => handleChange('displayName', v)} />
              <FormField label="Username / Handle" value={profile.username} onChange={v => handleChange('username', v)} />
              <FormField label="Email Address" type="email" value={profile.email} onChange={v => handleChange('email', v)} />
              <FormField label="Phone Number" type="tel" value={profile.phone} onChange={v => handleChange('phone', v)} />
            </div>
          </div>
        );
      case 'B':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-left-2">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-full md:w-1/3 space-y-4">
                 <div className="relative group">
                   <div className="aspect-square bg-slate-100 rounded-3xl border-4 border-white shadow-xl overflow-hidden flex items-center justify-center">
                     {profile.profilePhoto ? <img src={profile.profilePhoto} className="w-full h-full object-cover" /> : <Camera size={48} className="text-slate-300" />}
                   </div>
                 </div>
                 <FormField label="Headline / Title" value={profile.headline} onChange={v => handleChange('headline', v)} placeholder="e.g. Executive Strategy Director" />
              </div>
              <div className="flex-1 w-full space-y-6">
                <FormField label="Short Bio" value={profile.bio} onChange={v => handleChange('bio', v)} multiline />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField label="Profession" value={profile.profession} onChange={v => handleChange('profession', v)} />
                  <FormField label="Industry" value={profile.industry} onChange={v => handleChange('industry', v)} />
                </div>
              </div>
            </div>
          </div>
        );
      case 'G':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-left-2 max-w-xl mx-auto">
            <div className="flex items-center justify-between p-6 bg-slate-900 text-white rounded-3xl shadow-xl">
               <div className="flex items-center gap-4">
                  <Shield size={24} className="text-indigo-400" />
                  <div>
                    <h4 className="font-black uppercase tracking-tight text-sm">Two-Factor Authentication</h4>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Enhanced Security for Executives</p>
                  </div>
               </div>
            </div>
          </div>
        );
      case 'H':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-left-2 max-w-2xl mx-auto">
             <p className="text-center text-slate-500 font-bold uppercase tracking-widest py-12">Monetization framework restricted to project leads.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-200 overflow-hidden relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-slate-50 pb-8">
           <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-indigo-950 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-200">
                <Settings size={40} className="animate-spin-slow" />
              </div>
              <div>
                <h2 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Onboarding Hub</h2>
                <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Context: {state.currentUser.role} Identity</p>
              </div>
           </div>
           <button 
            onClick={() => alert('Operational details synced.')}
            className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
           >
              <Save size={18} /> Sync Account
           </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-10 pb-2 border-b border-slate-50">
           {tabs.map(tab => (
             <button 
              key={tab.key}
              onClick={() => setActiveTab(tab.key as TabKey)}
              className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === tab.key ? 'bg-indigo-950 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
             >
               {tab.icon}
               {tab.label}
             </button>
           ))}
        </div>

        <div className="min-h-[500px]">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

const FormField = ({ label, value, onChange, type = "text", multiline = false, placeholder = "", icon = null }: any) => (
  <div className="flex flex-col gap-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
      {icon}
      {label}
    </label>
    {multiline ? (
      <textarea 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all min-h-[100px] resize-none"
        placeholder={placeholder}
      />
    ) : (
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all"
        placeholder={placeholder}
      />
    )}
  </div>
);

export default ProfileView;
