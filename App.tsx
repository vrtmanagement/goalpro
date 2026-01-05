
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Target, Calendar, Clock, BarChart3, 
  ChevronRight, LayoutDashboard, BrainCircuit, 
  CheckSquare, MessageSquare, Menu, X, Settings,
  Briefcase, Users, UserCircle, LogOut, ShieldCheck, Sparkles, Diamond,
  Mail, Bell, AlertTriangle
} from 'lucide-react';
import { PlanningState, Goal, ReflectionData, TeamMember, ProfileData, EmailLog } from './types';
import { BrandingLogo, HOURS } from './constants';
import YearlyView from './views/YearlyView';
import QuarterlyView from './views/QuarterlyView';
import MonthlyView from './views/MonthlyView';
import WeeklyView from './views/WeeklyView';
import DailyView from './views/DailyView';
import ReflectionView from './views/ReflectionView';
import DashboardView from './views/DashboardView';
import WorkspacesView from './views/WorkspacesView';
import ProfileView from './views/ProfileView';
import CommsHubView from './views/CommsHubView';

const INITIAL_TEAM: TeamMember[] = [
  { id: 'u-1', name: 'Alex Rivera (Admin)', role: 'Admin', email: 'alex@goalpro.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', status: 'Active' },
  { id: 'u-2', name: 'Sarah Chen (Leader)', role: 'Leader', email: 'sarah@goalpro.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah', status: 'Active' },
  { id: 'u-3', name: 'James Wilson (Employee)', role: 'Employee', email: 'james@goalpro.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James', status: 'Active' },
];

const EMPTY_PROFILE: ProfileData = {
  firstName: '', lastName: '', displayName: '', username: '', email: '', phone: '',
  dob: '', gender: '', country: '', city: '', language: '', agreedTerms: false,
  profilePhoto: '', coverPhoto: '', headline: '', bio: '', about: '', profession: '',
  industry: '', company: '', website: '', workplace: '', jobTitle: '', experience: '',
  education: '', certifications: '', skills: '', portfolio: '', achievements: '',
  testimonials: '', mediaMentions: '', speakingEvents: '', interests: '',
  topicsToFollow: '', communities: '', tags: '', targetConnections: '',
  pinnedPost: '', featuredPosts: '', featuredArticles: '', featuredVideos: '',
  featuredLinks: '', highlights: '', contactMethod: '', businessEmail: '',
  whatsapp: '', bookingLink: '', dmPreference: 'open', ctaButton: '',
  primaryOffer: '', twoFactorEnabled: false, recoveryEmail: '', recoveryPhone: '',
  securityQuestions: '', verificationId: '', accountType: 'Personal',
  businessCategory: '', businessAddress: '', paymentDetails: '', taxDetails: '',
  productsToSell: ''
};

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [state, setState] = useState<PlanningState>({
    currentYear: 2026,
    currentUser: INITIAL_TEAM[0],
    profile: EMPTY_PROFILE,
    yearlyGoals: [
      { id: '1', text: 'Achieve $10M ARR', completed: false, level: 'year' },
      { id: '2', text: 'Expand to 3 Global Regions', completed: false, level: 'year' },
      { id: '3', text: 'Build AI-First Culture', completed: false, level: 'year' },
    ],
    quarterlyGoals: [
      { id: 'q1', text: '', completed: false, level: 'quarter' },
      { id: 'q2', text: '', completed: false, level: 'quarter' },
      { id: 'q3', text: '', completed: false, level: 'quarter' },
    ],
    monthlyGoals: Array.from({ length: 5 }, (_, i) => ({ 
      id: `m${i}`, text: '', completed: false, level: 'month', details: '' 
    })),
    weeklyGoals: [],
    dailyGoals: [],
    dailyPriorities: ['', '', '', '', ''],
    schedule: HOURS.map(h => ({ time: h, activity: '' })),
    reflection: {
      accomplishments: '', mistakes: '', lessons: '', forgotten: '', prevention: '', energyPeaks: '', bigRocksTomorrow: ''
    },
    team: INITIAL_TEAM,
    workspaces: [
      {
        id: 'ws-1', name: 'Global Operations', projects: [
          {
            id: 'p-1', 
            name: 'Strategic Expansion', 
            status: 'launched',
            dateCreated: '2026-03-01',
            businessCase: 'EMEA represents a $5B untapped opportunity for our core productivity suite.',
            problemStatement: 'Current market saturation in North America limiting MoM growth to sub-5%.',
            objective: 'Successfully establish a beachhead in the EMEA market with 50 beta corporate partners.',
            keyResults: 'Sign 50 enterprise partners, establish London hub, reach $1M localized ARR.',
            inScope: 'Market research, corporate outreach, product localization.',
            outOfScope: 'Direct B2C sales, physical office construction.',
            benefits: 'Diversified revenue streams and 20% increase in global valuation.',
            champion: 'Alex Rivera',
            leadId: 'u-2',
            smeIds: ['u-1', 'u-2', 'u-3'],
            phases: { 
              phase0: 'GRPI Tool deployment and initial communication plan finalized.',
              phase1: 'Market data synthesis complete.',
              phase2: 'Partner outreach initiated.'
            },
            tasks: [
              { id: 't-1', title: 'Synthesize Market Data', status: 'done', priority: 'high', assigneeId: 'u-1', createdBy: 'Alex Rivera', createdAt: '2026-03-01T10:00:00Z', updatedAt: '2026-03-01T10:00:00Z' },
              { id: 't-2', title: 'Draft Partner Agreement', status: 'doing', priority: 'medium', assigneeId: 'u-2', createdBy: 'Sarah Chen', createdAt: '2026-03-02T14:30:00Z', updatedAt: '2026-03-02T14:30:00Z', dueDate: '2026-03-05' },
            ],
            chatter: [
              { id: 'c-1', userId: 'u-1', userName: 'Alex Rivera', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', text: 'Strategic mission initialized. Sarah, take the lead on partner sourcing.', timestamp: '2026-03-01T09:00:00Z', type: 'comment' }
            ]
          }
        ]
      }
    ],
    emailLogs: []
  });

  useEffect(() => {
    const saved = localStorage.getItem('goalpro-v4-state-final');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState(parsed);
        setIsLoggedIn(true);
      } catch (e) {
        console.error("Critical State Load Failure", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('goalpro-v4-state-final', JSON.stringify(state));
  }, [state]);

  const updateState = useCallback((updater: (prev: PlanningState) => PlanningState) => {
    setState(prev => updater(prev));
  }, []);

  useEffect(() => {
    const checkDeadlines = () => {
      const today = new Date().toISOString().split('T')[0];
      let hasChanges = false;
      const newEmailLogs: EmailLog[] = [];

      const nextWorkspaces = state.workspaces.map(ws => ({
        ...ws,
        projects: ws.projects.map(p => ({
          ...p,
          tasks: p.tasks.map(t => {
            if (t.dueDate && t.dueDate < today && t.status !== 'done' && !t.emailNotificationSent) {
              const assignee = state.team.find(m => m.id === t.assigneeId);
              if (assignee) {
                hasChanges = true;
                const logEntry: EmailLog = {
                  id: `email-${Date.now()}-${t.id}`,
                  recipientEmail: assignee.email,
                  subject: `⚠️ URGENT: Task "${t.title}" is OVERDUE`,
                  body: `Strategic Transmission for ${assignee.name},\n\nOur system has flagged task "${t.title}" in project "${p.name}" as OVERDUE (Deadline: ${t.dueDate}). Impact level is critical. Please re-synchronize immediately.\n\nGenerated via GoalPro Core AI.`,
                  sentAt: new Date().toISOString(),
                  taskId: t.id,
                  type: 'overdue_alert'
                };
                newEmailLogs.push(logEntry);
                return { ...t, emailNotificationSent: true };
              }
            }
            return t;
          })
        }))
      }));

      if (hasChanges) {
        updateState(prev => ({
          ...prev,
          workspaces: nextWorkspaces,
          emailLogs: [...prev.emailLogs, ...newEmailLogs]
        }));
      }
    };

    const interval = setInterval(checkDeadlines, 60000); 
    checkDeadlines(); 
    return () => clearInterval(interval);
  }, [state.workspaces, state.team, updateState]);

  const handleLogin = (user: TeamMember) => {
    setState(prev => ({ ...prev, currentUser: user }));
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden selection:bg-indigo-500 selection:text-white">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-violet-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-700 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-blob animation-delay-4000"></div>

        <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-20 items-center relative z-10">
          <div className="hidden lg:block space-y-10">
             <div className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-xs font-black uppercase tracking-[0.4em] backdrop-blur-md">
                <ShieldCheck size={16} /> Secure Operational Layer
             </div>
             <h1 className="text-9xl font-black text-white italic tracking-tighter leading-[0.8] uppercase">
                GoalPro <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-500 text-glow">OS v4.0</span>
             </h1>
             <p className="text-slate-400 text-2xl max-w-md leading-relaxed font-medium">
               Command-line performance for the modern enterprise visionary.
             </p>
          </div>

          <div className="glass-card rounded-[5rem] p-20 shadow-2xl relative animate-in fade-in zoom-in-95 duration-1000 border-white/10">
             <div className="mb-12">
                <h2 className="text-4xl font-black uppercase italic text-white tracking-tighter mb-4">Command Authorization</h2>
                <div className="h-1.5 w-24 bg-indigo-600 rounded-full"></div>
             </div>
             
             <div className="space-y-6">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] px-2">Personnel Authentication Required</p>
                {state.team.filter(u => u.status === 'Active').map(user => (
                  <button 
                    key={user.id}
                    onClick={() => handleLogin(user)}
                    className="w-full flex items-center gap-8 p-8 rounded-[3rem] border border-white/5 bg-white/5 hover:bg-white/10 hover:border-indigo-500/50 transition-all group relative overflow-hidden active:scale-95"
                  >
                    <div className="relative">
                      <img src={user.avatar} className="w-20 h-20 rounded-[1.75rem] border-2 border-white/10 shadow-2xl transition-transform group-hover:scale-105" alt={user.name} />
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-slate-900 rounded-full"></div>
                    </div>
                    <div className="text-left relative z-10">
                      <div className="font-black text-white text-2xl group-hover:text-indigo-400 transition-colors italic uppercase tracking-tighter leading-none">{user.name}</div>
                      <div className={`text-[11px] font-black uppercase tracking-widest flex items-center gap-2 mt-3 ${user.role === 'Admin' ? 'text-indigo-500' : user.role === 'Leader' ? 'text-amber-500' : 'text-slate-500'}`}>
                         <div className={`w-2 h-2 rounded-full ${user.role === 'Admin' ? 'bg-indigo-500' : user.role === 'Leader' ? 'bg-amber-500' : 'bg-slate-500'}`}></div>
                         Level {user.role === 'Admin' ? '01' : '02'} Access Approved
                      </div>
                    </div>
                    <div className="ml-auto w-14 h-14 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-all shadow-inner">
                       <ChevronRight size={28} className="text-slate-500 group-hover:text-white" />
                    </div>
                  </button>
                ))}
             </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-50 flex overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
        <aside className={`${isSidebarOpen ? 'w-80' : 'w-24'} bg-slate-950 text-white transition-all duration-500 flex flex-col z-50 shadow-[50px_0_100px_-50px_rgba(0,0,0,0.5)]`}>
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            {isSidebarOpen ? (
               <BrandingLogo />
            ) : <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center font-black text-2xl mx-auto italic shadow-lg">GP</div>}
          </div>

          <nav className="flex-1 py-10 space-y-2 overflow-y-auto px-6 scrollbar-hide">
            <SidebarLink to="/" icon={<LayoutDashboard size={22}/>} label="Command Matrix" collapsed={!isSidebarOpen} />
            <SidebarLink to="/workspaces" icon={<Briefcase size={22}/>} label="Global Ops" collapsed={!isSidebarOpen} />
            <SidebarLink to="/comms" icon={<Mail size={22}/>} label="Comms Terminal" collapsed={!isSidebarOpen} />
            <div className="h-px bg-white/5 mx-4 my-6"></div>
            <SidebarLink to="/yearly" icon={<Target size={22}/>} label="Yearly Vision" collapsed={!isSidebarOpen} />
            <SidebarLink to="/quarterly" icon={<BarChart3 size={22}/>} label="90-Day Sprints" collapsed={!isSidebarOpen} />
            <SidebarLink to="/monthly" icon={<Calendar size={22}/>} label="Monthly Base" collapsed={!isSidebarOpen} />
            <SidebarLink to="/weekly" icon={<CheckSquare size={22}/>} label="Weekly Focus" collapsed={!isSidebarOpen} />
            <SidebarLink to="/daily" icon={<Clock size={22}/>} label="Daily Protocol" collapsed={!isSidebarOpen} />
            <SidebarLink to="/reflection" icon={<BrainCircuit size={22}/>} label="Review Matrix" collapsed={!isSidebarOpen} />
            <div className="h-px bg-white/5 mx-4 my-6"></div>
            <SidebarLink to="/profile" icon={<UserCircle size={22}/>} label="Core Identity" collapsed={!isSidebarOpen} />
          </nav>

          <button onClick={handleLogout} className="m-8 flex items-center justify-center p-5 bg-white/5 hover:bg-rose-600/10 text-slate-500 hover:text-rose-400 rounded-[2rem] transition-all border border-transparent hover:border-rose-500/20">
             <LogOut size={22} />
             {isSidebarOpen && <span className="ml-4 text-[11px] font-black uppercase tracking-widest">Terminate Uplink</span>}
          </button>
        </aside>

        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          <header className="h-24 bg-white/80 backdrop-blur-3xl border-b border-slate-200 flex items-center justify-between px-12 shrink-0 relative z-40">
            <div className="flex items-center gap-8">
              <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all active:scale-90">
                <Menu size={24} className="text-slate-400" />
              </button>
              <div className="flex items-center gap-4">
                <h1 className="text-base font-black text-slate-900 uppercase italic tracking-tighter">GoalPro Operating System</h1>
                <div className={`px-5 py-2 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl ${state.currentUser.role === 'Admin' ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-amber-500 text-white shadow-amber-100'}`}>
                  {state.currentUser.role} Authorization Active
                </div>
              </div>
            </div>
            <div className="flex items-center gap-10">
               <div className="flex items-center gap-6 pr-10 border-r border-slate-100">
                  <div className="text-right">
                    <div className="text-base font-black text-slate-900 uppercase italic leading-none">{state.currentUser.name}</div>
                    <div className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest mt-2 italic">Security Level: {state.currentUser.role}</div>
                  </div>
                  <img src={state.currentUser.avatar} className="w-14 h-14 rounded-2xl border-4 border-white shadow-2xl" alt="Avatar" />
               </div>
               <Link to="/comms" className="relative p-4 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-all text-slate-600 group active:scale-95">
                  <Bell size={24} className="group-hover:rotate-12 transition-transform" />
                  {state.emailLogs.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-7 h-7 bg-rose-500 text-white text-[11px] font-black flex items-center justify-center rounded-full border-4 border-white shadow-lg animate-bounce">
                      {state.emailLogs.length}
                    </span>
                  )}
               </Link>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-16 bg-slate-50/50 no-scrollbar">
            <Routes>
              <Route path="/" element={<DashboardView state={state} />} />
              <Route path="/profile" element={<ProfileView state={state} updateState={updateState} />} />
              <Route path="/workspaces" element={<WorkspacesView state={state} updateState={updateState} />} />
              <Route path="/comms" element={<CommsHubView state={state} />} />
              <Route path="/yearly" element={<YearlyView state={state} updateState={updateState} />} />
              <Route path="/quarterly" element={<QuarterlyView state={state} updateState={updateState} />} />
              <Route path="/monthly" element={<MonthlyView state={state} updateState={updateState} />} />
              <Route path="/weekly" element={<WeeklyView state={state} updateState={updateState} />} />
              <Route path="/daily" element={<DailyView state={state} updateState={updateState} />} />
              <Route path="/reflection" element={<ReflectionView state={state} updateState={updateState} />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

const SidebarLink = ({ to, icon, label, collapsed }: { to: string, icon: any, label: string, collapsed: boolean }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-6 px-7 py-5 rounded-[2.5rem] transition-all duration-300 relative group ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40' 
          : 'text-slate-500 hover:bg-white/5 hover:text-white'
      } ${collapsed ? 'justify-center px-0' : ''}`}
    >
      <div className={`shrink-0 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110 opacity-70'}`}>{icon}</div>
      {!collapsed && <span className="text-[12px] font-black uppercase tracking-widest truncate">{label}</span>}
      {isActive && !collapsed && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-8 bg-white rounded-r-full shadow-[0_0_15px_white]"></div>
      )}
    </Link>
  );
};

export default App;
