
import React, { useState, useMemo } from 'react';
import { 
  PlanningState, 
  WorkspaceProject, 
  WorkspaceTask, 
  TaskStatus, 
  ProjectStatus, 
  TeamMember,
  ProjectChatterEntry,
  ProjectPhases
} from '../types';
import { 
  Plus, Layout, List as ListIcon, Trash2, X, ChevronDown, 
  Search, RotateCcw, ShieldCheck, GripVertical, Edit2, 
  Lock, ArrowRight, Zap, Repeat, Layers, User, Users,
  MessageSquare, Calendar, Target, Briefcase, 
  CheckCircle, AlertCircle, Send, AtSign, Filter,
  TrendingUp, Info, ChevronRight, MoreVertical,
  Flag, Clock, AlignLeft, CheckSquare, Diamond, AlertTriangle, UserPlus, Sparkles, Brain, Loader2
} from 'lucide-react';
import { GeminiService } from '../services/geminiService';

interface Props {
  state: PlanningState;
  updateState: (updater: (prev: PlanningState) => PlanningState) => void;
}

const STATUS_CONFIG: Record<ProjectStatus, { label: string, color: string, bg: string, icon: any }> = {
  draft: { label: 'Draft', color: 'text-slate-500', bg: 'bg-slate-100', icon: Edit2 },
  ready: { label: 'Ready to Launch', color: 'text-amber-600', bg: 'bg-amber-50', icon: Flag },
  launched: { label: 'Launched', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: Zap },
  completed: { label: 'Completed', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
  archived: { label: 'Archived', color: 'text-slate-400', bg: 'bg-slate-50', icon: Lock }
};

const WorkspacesView: React.FC<Props> = ({ state, updateState }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [projectTab, setProjectTab] = useState<'details' | 'chatter'>('details');
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [editingTask, setEditingTask] = useState<WorkspaceTask | null>(null);
  const [chatterInput, setChatterInput] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropTargetStatus, setDropTargetStatus] = useState<TaskStatus | null>(null);
  
  // AI Modal States
  const [showAiModal, setShowAiModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiCount, setAiCount] = useState(5);
  const [aiStatus, setAiStatus] = useState<TaskStatus>('todo');

  // Permissions
  const currentUser = state.currentUser;
  const isAdmin = currentUser.role === 'Admin';
  const isLeader = currentUser.role === 'Leader';

  const canCreateProject = isAdmin || isLeader;
  const canDeleteProject = isAdmin;
  const canEditProjectInfo = isAdmin || isLeader;
  const canLaunchProject = isAdmin || isLeader;

  // Selected Project
  const activeProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return state.workspaces.flatMap(w => w.projects).find(p => p.id === selectedProjectId);
  }, [state.workspaces, selectedProjectId]);

  // Project Filtering
  const filteredProjects = useMemo(() => {
    const all = state.workspaces.flatMap(w => w.projects);
    return all.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = projectFilter === 'all' || p.status === projectFilter;
      return matchesSearch && matchesStatus;
    });
  }, [state.workspaces, searchTerm, projectFilter]);

  // Launch Validation
  const validateProjectForLaunch = (p: WorkspaceProject) => {
    const required = [
      p.name, p.businessCase, p.problemStatement, p.objective, 
      p.keyResults, p.inScope, p.outOfScope, p.leadId
    ];
    const teamReady = p.smeIds.length > 0;
    const timelineReady = !!p.phases.phase0;
    return required.every(field => field && field.trim().length > 0) && teamReady && timelineReady;
  };

  const isProjectReady = activeProject ? validateProjectForLaunch(activeProject) : false;

  // Actions
  const handleCreateProject = () => {
    if (!canCreateProject) return;
    const name = prompt("Enter Project Name:");
    if (!name) return;

    const newProject: WorkspaceProject = {
      id: `p-${Date.now()}`,
      name,
      status: 'draft',
      dateCreated: new Date().toISOString().split('T')[0],
      businessCase: '',
      problemStatement: '',
      objective: '',
      keyResults: '',
      inScope: '',
      outOfScope: '',
      benefits: '',
      champion: '',
      leadId: currentUser.id,
      smeIds: [],
      phases: {},
      tasks: [],
      chatter: []
    };

    updateState(prev => ({
      ...prev,
      workspaces: prev.workspaces.map((ws, i) => i === 0 ? {
        ...ws, projects: [...ws.projects, newProject]
      } : ws)
    }));
    setSelectedProjectId(newProject.id);
  };

  const updateProject = (updates: Partial<WorkspaceProject>) => {
    if (!selectedProjectId) return;
    updateState(prev => ({
      ...prev,
      workspaces: prev.workspaces.map(ws => ({
        ...ws,
        projects: ws.projects.map(p => p.id === selectedProjectId ? { ...p, ...updates } : p)
      }))
    }));
  };

  const handleAddTask = (status: TaskStatus = 'todo') => {
    if (!activeProject) return;
    if (activeProject.status === 'draft') {
      alert("Project is in Draft mode. Complete required sections to launch and enable tasks.");
      return;
    }
    const title = prompt("Task Name:");
    if (!title) return;

    const newTask: WorkspaceTask = {
      id: `t-${Date.now()}`,
      title,
      status,
      priority: 'medium',
      assigneeId: currentUser.id,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    updateProject({ tasks: [...activeProject.tasks, newTask] });
  };

  const handleGenerateTasksAI = async () => {
    if (!activeProject) return;
    setIsGenerating(true);
    try {
      const suggestedTasks = await GeminiService.generateProjectTasks(
        activeProject.name,
        activeProject.objective || activeProject.problemStatement || "No description provided",
        aiCount,
        aiStatus
      );

      const newTasks: WorkspaceTask[] = suggestedTasks.map((t: any, i: number) => ({
        id: `t-ai-${Date.now()}-${i}`,
        title: t.title,
        description: t.description || "",
        status: aiStatus,
        priority: (['low', 'medium', 'high'].includes(t.priority) ? t.priority : 'medium') as any,
        assigneeId: currentUser.id,
        createdBy: "GoalPro AI Agent",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));

      updateProject({ tasks: [...activeProject.tasks, ...newTasks] });
      setShowAiModal(false);
    } catch (error) {
      console.error("AI Generation Failed:", error);
      alert("AI failed to generate tasks. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteTask = (tid: string) => {
    if (!activeProject || !confirm("Delete this task?")) return;
    updateProject({ tasks: activeProject.tasks.filter(t => t.id !== tid) });
  };

  const handleUpdateTask = (tid: string, updates: Partial<WorkspaceTask>) => {
    if (!activeProject) return;
    updateProject({
      tasks: activeProject.tasks.map(t => t.id === tid ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t)
    });
  };

  const handleReorderTasks = (fromIndex: number, toIndex: number) => {
    if (!activeProject) return;
    const tasks = [...activeProject.tasks];
    const [moved] = tasks.splice(fromIndex, 1);
    tasks.splice(toIndex, 0, moved);
    updateProject({ tasks });
  };

  const handlePostChatter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !chatterInput.trim()) return;

    const entry: ProjectChatterEntry = {
      id: `c-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text: chatterInput,
      timestamp: new Date().toISOString(),
      type: 'comment'
    };

    updateProject({ chatter: [...activeProject.chatter, entry] });
    setChatterInput('');
  };

  if (!activeProject) {
    return (
      <div className="h-full flex flex-col -m-12 animate-in fade-in duration-500 bg-slate-50">
        <div className="bg-white border-b border-slate-200 px-12 py-10 flex flex-col gap-8 shadow-sm z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900">Operations</h2>
              <p className="text-slate-500 font-medium text-lg mt-1 italic">Enterprise Mission Control</p>
            </div>
            {canCreateProject && (
              <button onClick={handleCreateProject} className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95">
                <Plus size={24} /> Create New Project
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" placeholder="Search strategic missions..." 
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-bold focus:bg-white focus:ring-8 focus:ring-indigo-50 outline-none transition-all shadow-inner"
              />
            </div>
            <div className="flex items-center gap-2 bg-white px-6 py-4 rounded-[2rem] border border-slate-200 shadow-sm">
              <Filter size={18} className="text-slate-400" />
              <select 
                value={projectFilter} onChange={e => setProjectFilter(e.target.value)}
                className="bg-transparent text-[11px] font-black uppercase tracking-widest outline-none cursor-pointer appearance-none pr-8 min-w-[140px]"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft Missions</option>
                <option value="ready">Ready to Launch</option>
                <option value="launched">Active Ops</option>
                <option value="completed">Success Log</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-12 no-scrollbar">
          {filteredProjects.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300">
              <Briefcase size={120} className="mb-8 opacity-10" />
              <p className="font-black uppercase tracking-[0.5em] text-sm text-center">No active missions in matrix</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredProjects.map(p => {
                const Config = STATUS_CONFIG[p.status];
                const Icon = Config.icon;
                return (
                  <div 
                    key={p.id} onClick={() => setSelectedProjectId(p.id)}
                    className="bg-white rounded-[4rem] border border-slate-200 p-12 shadow-sm hover:shadow-2xl hover:border-indigo-500 transition-all cursor-pointer group flex flex-col relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8 text-indigo-500/5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                       <Target size={120} />
                    </div>
                    
                    <div className="flex items-center justify-between mb-8 relative z-10">
                      <div className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest ${Config.bg} ${Config.color} border border-current/10`}>
                        <Icon size={14} /> {Config.label}
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.dateCreated}</span>
                    </div>

                    <h3 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900 mb-6 group-hover:text-indigo-600 transition-colors leading-tight">{p.name}</h3>
                    
                    <p className="text-slate-500 text-xs font-medium line-clamp-3 flex-1 mb-10 leading-relaxed">
                      {p.objective || "Awaiting strategic objective definition..."}
                    </p>

                    <div className="pt-8 border-t border-slate-50 flex items-center justify-between relative z-10">
                      <div className="flex -space-x-4">
                        {p.smeIds.slice(0, 3).map(id => {
                          const m = state.team.find(tm => tm.id === id);
                          return m ? <img key={id} src={m.avatar} className="w-10 h-10 rounded-2xl border-4 border-white shadow-lg" alt={m.name} title={m.name} /> : null;
                        })}
                        {p.smeIds.length > 3 && (
                          <div className="w-10 h-10 rounded-2xl bg-slate-100 border-4 border-white flex items-center justify-center text-[11px] font-black text-slate-400 shadow-lg">
                            +{p.smeIds.length - 3}
                          </div>
                        )}
                        {p.smeIds.length === 0 && <div className="text-[10px] font-black text-slate-300 uppercase italic">Unstaffed</div>}
                      </div>
                      <div className="flex items-center gap-3 text-slate-400 group-hover:text-indigo-600 transition-all">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Deploy</span>
                        <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <ChevronRight size={18} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col -m-12 animate-in fade-in duration-500 bg-slate-50 overflow-hidden">
      <div className="bg-white border-b border-slate-200 px-12 py-8 flex flex-col gap-6 shadow-sm z-30 shrink-0">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setSelectedProjectId(null)}
            className="flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-all group"
          >
            <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-all"><RotateCcw size={14} /></div>
            Workspace Hub
          </button>
          <div className="flex items-center gap-4">
            {canDeleteProject && (
              <button 
                onClick={() => { if(confirm("Terminate mission?")) setSelectedProjectId(null); }}
                className="p-3 text-slate-300 hover:text-rose-600 transition-colors"
              >
                <Trash2 size={22} />
              </button>
            )}
            <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest ${STATUS_CONFIG[activeProject.status].bg} ${STATUS_CONFIG[activeProject.status].color} border border-current/10 shadow-lg shadow-current/5`}>
              {React.createElement(STATUS_CONFIG[activeProject.status].icon, { size: 16 })}
              {STATUS_CONFIG[activeProject.status].label}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-10">
          <div className="flex-1 flex items-center gap-4">
            <div className="w-16 h-16 bg-slate-950 rounded-3xl flex items-center justify-center text-indigo-400 shadow-2xl italic">
               <Target size={32} />
            </div>
            <input 
              type="text" value={activeProject.name}
              readOnly={!canEditProjectInfo}
              onChange={e => updateProject({ name: e.target.value })}
              className={`text-5xl font-black uppercase italic tracking-tighter text-slate-900 border-none outline-none focus:ring-0 bg-transparent p-0 w-full transition-all ${!canEditProjectInfo ? 'cursor-default' : 'hover:text-indigo-600'}`}
              placeholder="Strategic Project Name"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-[2rem] border border-slate-200 shadow-inner">
            <button 
              onClick={() => setProjectTab('details')}
              className={`flex items-center gap-4 px-8 py-3.5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${projectTab === 'details' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Target size={20} /> Project Core
            </button>
            <button 
              onClick={() => setProjectTab('chatter')}
              className={`flex items-center gap-4 px-8 py-3.5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${projectTab === 'chatter' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <MessageSquare size={20} /> Project Chatter
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto no-scrollbar flex flex-col">
        {projectTab === 'details' ? (
          <div className="p-16 space-y-16 animate-in slide-in-from-bottom-4 duration-500 pb-32">
            
            <div className="bg-white rounded-[5rem] border border-slate-200 shadow-2xl p-20 space-y-16 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-indigo-600 to-violet-700"></div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                <ProjectSection 
                  label="Mission Date" icon={<Calendar size={18}/>} 
                  value={activeProject.dateCreated} readOnly 
                />
                <ProjectSection 
                  label="Business Case" icon={<TrendingUp size={18}/>}
                  value={activeProject.businessCase} 
                  onChange={v => updateProject({ businessCase: v })}
                  multiline readOnly={!canEditProjectInfo}
                />
                <ProjectSection 
                  label="Problem / Opportunity Statement" icon={<AlertCircle size={18}/>}
                  value={activeProject.problemStatement} 
                  onChange={v => updateProject({ problemStatement: v })}
                  multiline readOnly={!canEditProjectInfo}
                />
                <ProjectSection 
                  label="Strategic Objective" icon={<Target size={18}/>}
                  value={activeProject.objective} 
                  onChange={v => updateProject({ objective: v })}
                  multiline readOnly={!canEditProjectInfo}
                />
                <ProjectSection 
                  label="Key Results (Success Matrix)" icon={<CheckSquare size={18}/>}
                  value={activeProject.keyResults} 
                  onChange={v => updateProject({ keyResults: v })}
                  multiline readOnly={!canEditProjectInfo}
                />
                <ProjectSection 
                  label="Benefits / Revenue Generation" icon={<Diamond size={18}/>}
                  value={activeProject.benefits} 
                  onChange={v => updateProject({ benefits: v })}
                  multiline readOnly={!canEditProjectInfo}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 pt-16 border-t border-slate-100">
                <div className="space-y-8">
                  <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3"><Layers size={18} className="text-indigo-500"/> Project Boundary</h4>
                  <div className="grid grid-cols-1 gap-10">
                    <ProjectSection label="In Scope Parameters" value={activeProject.inScope} onChange={v => updateProject({ inScope: v })} multiline readOnly={!canEditProjectInfo} />
                    <ProjectSection label="Out of Scope Exclusions" value={activeProject.outOfScope} onChange={v => updateProject({ outOfScope: v })} multiline readOnly={!canEditProjectInfo} />
                  </div>
                </div>
                
                <div className="space-y-8">
                  <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3"><Users size={18} className="text-indigo-500"/> Project Architecture Team</h4>
                  <div className="space-y-10">
                    <div className="flex flex-col gap-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={14}/> Mission Champion</label>
                      <input 
                        type="text" value={activeProject.champion} 
                        readOnly={!canEditProjectInfo}
                        onChange={e => updateProject({ champion: e.target.value })}
                        className="bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:bg-white focus:ring-8 focus:ring-indigo-50 transition-all shadow-inner"
                        placeholder="Stakeholder/Executive Champion..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8">
                      <TeamSelector 
                        label="Project Lead" 
                        value={activeProject.leadId} 
                        onChange={v => updateProject({ leadId: v })}
                        team={state.team}
                        readOnly={!canEditProjectInfo}
                      />
                      <MultiTeamSelector 
                        label="Team Members (SMEs)" 
                        value={activeProject.smeIds} 
                        onChange={v => updateProject({ smeIds: v })}
                        team={state.team}
                        readOnly={!canEditProjectInfo}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-16 border-t border-slate-100">
                <div className="flex items-center justify-between mb-10">
                   <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3"><Clock size={18} className="text-indigo-500"/> Mission Review Timeline</h4>
                   <div className="px-4 py-2 bg-slate-50 rounded-xl text-[9px] font-black uppercase text-slate-400 border border-slate-100">Linear Progression Matrix</div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  {[0,1,2,3,4,5,6,7].map(num => (
                    <div key={num} className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        {num === 0 ? <Zap size={12} className="text-indigo-500" /> : <MoreVertical size={12} className="text-slate-200" />}
                        Phase {num}{num === 0 ? " (GRPI Focus)" : ""}
                      </label>
                      <input 
                        type="text" 
                        readOnly={!canEditProjectInfo}
                        value={(activeProject.phases as any)[`phase${num}`] || ''}
                        onChange={e => updateProject({ phases: { ...activeProject.phases, [`phase${num}`]: e.target.value } })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-xs font-bold outline-none focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner"
                        placeholder={`Objectives for phase ${num}...`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={`mt-16 p-12 rounded-[4rem] border-2 border-dashed flex items-center justify-between transition-all ${isProjectReady ? 'bg-emerald-50/50 border-emerald-200' : 'bg-amber-50/50 border-amber-200'}`}>
                <div className="flex items-center gap-8">
                  <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-2xl ${isProjectReady ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                    {isProjectReady ? <CheckCircle size={40} /> : <AlertCircle size={40} />}
                  </div>
                  <div className="space-y-2">
                    <h5 className="text-2xl font-black uppercase italic tracking-tighter text-slate-900">Project Launch Readiness Matrix</h5>
                    <p className={`text-[11px] font-black uppercase tracking-widest ${isProjectReady ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {isProjectReady ? "All strategic parameters confirmed. System ready for deployment." : "Incomplete sections detected. Mission launch is restricted."}
                    </p>
                  </div>
                </div>
                
                {canLaunchProject && (
                  <div className="flex items-center gap-4 bg-white p-3 rounded-[2.5rem] shadow-xl border border-slate-200">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 px-4">Set Status</span>
                    <select 
                      value={activeProject.status}
                      onChange={e => updateProject({ status: e.target.value as ProjectStatus })}
                      className="bg-slate-50 border border-slate-100 rounded-[2rem] px-8 py-4 text-[11px] font-black uppercase tracking-widest outline-none cursor-pointer hover:bg-white transition-all appearance-none pr-12 min-w-[200px]"
                    >
                      <option value="draft">Draft Protocol</option>
                      <option value="ready" disabled={!isProjectReady}>Ready for Launch</option>
                      <option value="launched" disabled={!isProjectReady}>Launched / Active</option>
                      <option value="completed">Mission Accomplished</option>
                      <option value="archived">Securely Archived</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-12">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900">Execution Layer</h3>
                  <p className="text-slate-500 font-medium text-lg mt-1 italic">Tactical deployment units.</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 bg-white p-2 rounded-[2rem] border border-slate-200 shadow-xl">
                    <button 
                      onClick={() => setViewMode('kanban')}
                      className={`flex items-center gap-4 px-8 py-3.5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${viewMode === 'kanban' ? 'bg-slate-950 text-white shadow-xl' : 'text-slate-400 hover:text-slate-900'}`}
                    >
                      <Layout size={20} /> Kanban
                    </button>
                    <button 
                      onClick={() => setViewMode('list')}
                      className={`flex items-center gap-4 px-8 py-3.5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${viewMode === 'list' ? 'bg-slate-950 text-white shadow-xl' : 'text-slate-400 hover:text-slate-900'}`}
                    >
                      <ListIcon size={20} /> Matrix List
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setShowAiModal(true)}
                      disabled={activeProject.status === 'draft'}
                      className={`flex items-center gap-3 px-8 py-5 bg-slate-950 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-2xl transition-all ${activeProject.status === 'draft' ? 'opacity-30 cursor-not-allowed grayscale' : 'hover:bg-indigo-900 hover:scale-105 active:scale-95'}`}
                    >
                      <Sparkles size={20} /> Suggest Tasks (AI)
                    </button>
                    <button 
                      onClick={() => handleAddTask()} 
                      disabled={activeProject.status === 'draft'}
                      className={`flex items-center gap-3 px-10 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-2xl transition-all ${activeProject.status === 'draft' ? 'opacity-30 cursor-not-allowed grayscale' : 'hover:bg-indigo-700 hover:scale-105 active:scale-95'}`}
                    >
                      <Plus size={24} /> New Task Unit
                    </button>
                  </div>
                </div>
              </div>

              {activeProject.status === 'draft' ? (
                <div className="bg-slate-100/50 border-4 border-slate-200 border-dashed rounded-[5rem] p-32 flex flex-col items-center text-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl mb-10">
                    <Lock size={40} className="text-slate-400" />
                  </div>
                  <h4 className="text-3xl font-black uppercase italic tracking-tight text-slate-900">Tactical Layer Locked</h4>
                  <p className="text-slate-500 font-medium text-lg max-w-xl mt-6 italic">Complete the required Project Core sections above to launch this mission and enable operational task management.</p>
                </div>
              ) : viewMode === 'kanban' ? (
                <div className="flex gap-12 overflow-x-auto pb-16 no-scrollbar min-h-[700px]">
                  {['todo', 'doing', 'review', 'done'].map(status => (
                    <KanbanColumn 
                      key={status} status={status as TaskStatus} 
                      tasks={activeProject.tasks.filter(t => t.status === status)}
                      state={state} 
                      onUpdate={handleUpdateTask} 
                      onDelete={handleDeleteTask}
                      onAddTask={() => handleAddTask(status as TaskStatus)}
                      onEdit={setEditingTask}
                      isDropTarget={dropTargetStatus === status}
                      onDragEnter={() => setDropTargetStatus(status as TaskStatus)}
                      onDragLeave={() => setDropTargetStatus(null)}
                      onDropTask={(taskId: string) => {
                        handleUpdateTask(taskId, { status: status as TaskStatus });
                        setDropTargetStatus(null);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-[4rem] border border-slate-200 shadow-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-10 w-12"></th>
                        <th className="px-6 py-10 text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational Unit</th>
                        <th className="px-12 py-10 text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Gate Status</th>
                        <th className="px-12 py-10 text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Ownership</th>
                        <th className="px-12 py-10 text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Deadline</th>
                        <th className="px-12 py-10 text-[12px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Ops</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {activeProject.tasks.map((t, index) => {
                        const isOverdue = t.dueDate && t.dueDate < new Date().toISOString().split('T')[0] && t.status !== 'done';
                        const currentAssignee = state.team.find(m => m.id === t.assigneeId);
                        return (
                          <tr 
                            key={t.id} 
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('taskIndex', index.toString());
                              e.currentTarget.style.opacity = '0.4';
                            }}
                            onDragEnd={(e) => {
                              e.currentTarget.style.opacity = '1';
                            }}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              const fromIndex = parseInt(e.dataTransfer.getData('taskIndex'));
                              if (fromIndex !== index) {
                                handleReorderTasks(fromIndex, index);
                              }
                            }}
                            className={`hover:bg-slate-50/50 transition-all group cursor-move ${isOverdue ? 'bg-rose-50/30' : ''}`}
                          >
                            <td className="px-6 py-8 text-slate-300">
                              <GripVertical size={20} />
                            </td>
                            <td className="px-6 py-8">
                              <div className="flex items-center gap-3">
                                <div className="font-black text-slate-900 italic tracking-tighter text-xl group-hover:text-indigo-600 transition-colors">{t.title}</div>
                                {isOverdue && (
                                  <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-600 text-white rounded-lg text-[9px] font-black uppercase animate-pulse">
                                    <AlertTriangle size={10} /> Overdue
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mt-2">
                               <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${t.priority === 'high' ? 'bg-rose-50 text-rose-600 border-rose-100' : t.priority === 'medium' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                                 {t.priority}
                               </span>
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Added by {t.createdBy || 'System'}</span>
                            </div>
                            </td>
                            <td className="px-12 py-8">
                              <select 
                                value={t.status} onChange={e => handleUpdateTask(t.id, { status: e.target.value as TaskStatus })}
                                className="bg-white border border-slate-200 rounded-2xl px-5 py-2.5 text-[10px] font-black uppercase tracking-widest outline-none shadow-sm cursor-pointer hover:border-indigo-400 transition-all"
                              >
                                <option value="todo">To Do</option>
                                <option value="doing">In Progress</option>
                                <option value="review">Review Gate</option>
                                <option value="done">Completed</option>
                              </select>
                            </td>
                            <td className="px-12 py-8">
                              <div className="flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-2xl border border-slate-200 w-fit hover:border-indigo-400 transition-all group/assignee">
                                <img src={currentAssignee?.avatar} className="w-8 h-8 rounded-xl border border-white shadow-sm" alt={currentAssignee?.name} />
                                <select 
                                  value={t.assigneeId || ''} 
                                  onChange={e => handleUpdateTask(t.id, { assigneeId: e.target.value })}
                                  className="bg-transparent text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none cursor-pointer hover:text-indigo-600 transition-all"
                                >
                                  {state.team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                </select>
                              </div>
                            </td>
                            <td className="px-12 py-8">
                               <div className={`flex items-center gap-2 text-[11px] font-black uppercase ${isOverdue ? 'text-rose-600' : 'text-slate-500'}`}>
                                  <Calendar size={14} className={isOverdue ? 'text-rose-600' : 'text-slate-300'} />
                                  {t.dueDate || 'Unscheduled'}
                               </div>
                            </td>
                            <td className="px-12 py-8 text-right">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => setEditingTask(t)} className="p-3 text-indigo-400 hover:bg-white rounded-2xl shadow-xl border border-transparent hover:border-slate-100"><Edit2 size={18}/></button>
                                <button onClick={() => handleDeleteTask(t.id)} className="p-3 text-rose-400 hover:bg-white rounded-2xl shadow-xl border border-transparent hover:border-slate-100"><Trash2 size={18}/></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {activeProject.tasks.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-12 py-20 text-center">
                             <div className="text-slate-300 font-black uppercase italic tracking-widest text-sm">No task units deployed in matrix</div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-16 max-w-5xl mx-auto w-full flex-1 flex flex-col gap-10 overflow-hidden pb-20">
            <div className="flex-1 overflow-y-auto space-y-8 pr-6 no-scrollbar pb-10">
              {activeProject.chatter.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-300">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl mb-10">
                    <MessageSquare size={40} className="opacity-10" />
                  </div>
                  <p className="font-black uppercase tracking-[0.5em] text-sm text-center">No chatter recorded for this mission</p>
                </div>
              ) : (
                activeProject.chatter.map(entry => (
                  <div key={entry.id} className="flex gap-6 animate-in slide-in-from-left-4 duration-300">
                    <img src={entry.userAvatar} className="w-14 h-14 rounded-[1.25rem] border-4 border-white shadow-2xl shrink-0" alt={entry.userName} />
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black uppercase italic text-slate-950 tracking-tight">{entry.userName}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">{new Date(entry.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <div className="bg-white p-8 rounded-[2.5rem] rounded-tl-none border border-slate-200 shadow-sm text-sm font-medium text-slate-700 leading-relaxed relative">
                        {entry.text}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handlePostChatter} className="bg-white p-5 rounded-[3rem] border border-slate-200 shadow-2xl flex items-center gap-6 group focus-within:ring-[12px] focus-within:ring-indigo-50/50 transition-all">
              <div className="w-12 h-12 bg-slate-950 rounded-[1.5rem] flex items-center justify-center text-indigo-400 shrink-0 shadow-xl">
                <AtSign size={24} />
              </div>
              <input 
                type="text" value={chatterInput} onChange={e => setChatterInput(e.target.value)}
                placeholder="Tag @team or post mission update..."
                className="flex-1 bg-transparent border-none outline-none text-base font-bold text-slate-800 placeholder:text-slate-300"
              />
              <button type="submit" className="p-5 bg-indigo-600 text-white rounded-[1.5rem] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 hover:scale-110 active:scale-95">
                <Send size={24} />
              </button>
            </form>
          </div>
        )}
      </div>

      {editingTask && (
        <TaskModal 
          task={editingTask} team={state.team}
          onClose={() => setEditingTask(null)}
          onSave={(updates: Partial<WorkspaceTask>) => {
            handleUpdateTask(editingTask.id, updates);
            setEditingTask(null);
          }}
        />
      )}

      {/* AI GENERATION MODAL */}
      {showAiModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[100] flex items-center justify-center p-12">
          <div className="bg-white rounded-[5rem] shadow-2xl border border-white/10 p-16 w-full max-w-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-4 bg-slate-950"></div>
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-slate-950 rounded-3xl flex items-center justify-center text-indigo-400 italic shadow-2xl">
                   <Brain size={32} />
                </div>
                <div>
                  <h3 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900">AI Task Synthesis</h3>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">GoalPro Strategic Agent</p>
                </div>
              </div>
              <button onClick={() => !isGenerating && setShowAiModal(false)} className="p-5 hover:bg-slate-100 rounded-[2rem] transition-all"><X size={36}/></button>
            </div>

            <div className="space-y-12">
               <div className="p-8 bg-slate-50 rounded-[3rem] border border-slate-100 italic font-medium text-slate-600 text-sm leading-relaxed">
                  "I will analyze the project mission <span className="text-indigo-600 font-black">"{activeProject.name}"</span> and generate tactical operational units to maximize strategic objective throughput."
               </div>

               <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">Mission Depth (Quantity)</label>
                    <div className="flex items-center gap-4">
                       <input 
                        type="range" min="1" max="10" value={aiCount} 
                        onChange={e => setAiCount(parseInt(e.target.value))}
                        className="flex-1 accent-indigo-600 h-2 bg-slate-100 rounded-full appearance-none cursor-pointer"
                       />
                       <span className="text-2xl font-black text-indigo-600 italic w-8">{aiCount}</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">Initial Matrix Status</label>
                    <select 
                      value={aiStatus}
                      onChange={e => setAiStatus(e.target.value as TaskStatus)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-8 py-4 text-sm font-bold outline-none shadow-inner"
                    >
                      <option value="todo">To Do</option>
                      <option value="doing">In Progress</option>
                      <option value="review">Review Gate</option>
                    </select>
                  </div>
               </div>
            </div>

            <div className="mt-16 flex gap-6">
              <button 
                onClick={handleGenerateTasksAI}
                disabled={isGenerating}
                className={`flex-1 flex items-center justify-center gap-4 py-6 rounded-[2.5rem] font-black uppercase tracking-[0.3em] shadow-2xl transition-all ${isGenerating ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-950 text-white hover:bg-indigo-950 hover:scale-105 active:scale-95'}`}
              >
                {isGenerating ? <Loader2 size={24} className="animate-spin" /> : <Sparkles size={24} />}
                {isGenerating ? 'Synthesizing Data...' : 'Generate AI Mission Units'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ProjectSection = ({ label, icon, value, onChange, multiline, readOnly }: any) => (
  <div className="space-y-4">
    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
       <div className="text-indigo-400">{icon}</div>
       {label}
    </label>
    {multiline ? (
      <textarea 
        readOnly={readOnly}
        value={value || ''} onChange={e => onChange?.(e.target.value)}
        className={`w-full bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8 text-sm font-bold text-slate-700 outline-none transition-all resize-none min-h-[160px] shadow-inner ${readOnly ? 'cursor-default' : 'focus:bg-white focus:ring-[12px] focus:ring-indigo-50'}`}
        placeholder={`Define ${label.toLowerCase()}...`}
      />
    ) : (
      <input 
        readOnly={readOnly}
        type="text" value={value || ''} onChange={e => onChange?.(e.target.value)}
        className={`w-full bg-slate-50 border border-slate-200 rounded-2xl px-8 py-5 text-sm font-bold text-slate-700 outline-none transition-all shadow-inner ${readOnly ? 'cursor-default' : 'focus:bg-white focus:ring-[12px] focus:ring-indigo-50'}`}
        placeholder={`Enter ${label.toLowerCase()}...`}
      />
    )}
  </div>
);

const TeamSelector = ({ label, value, onChange, team, readOnly }: any) => (
  <div className="flex flex-col gap-4">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={14}/> {label}</label>
    <select 
      disabled={readOnly}
      value={value || ''} onChange={e => onChange(e.target.value)}
      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold outline-none shadow-inner"
    >
      <option value="">Select Resource...</option>
      {team.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
    </select>
  </div>
);

const MultiTeamSelector = ({ label, value, onChange, team, readOnly }: any) => (
  <div className="flex flex-col gap-4">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Users size={14}/> {label}</label>
    <div className="flex flex-wrap gap-2 mb-2 min-h-[44px]">
      {value.map((id: string) => {
        const m = team.find((t: any) => t.id === id);
        return m ? (
          <div key={id} className="flex items-center gap-3 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl border border-indigo-100 text-[10px] font-black uppercase tracking-widest">
            {m.name}
            {!readOnly && <button onClick={() => onChange(value.filter((tid: string) => tid !== id))} className="hover:text-rose-600 transition-colors"><X size={14}/></button>}
          </div>
        ) : null;
      })}
    </div>
    {!readOnly && (
      <select 
        onChange={e => {
          if (!e.target.value) return;
          if (!value.includes(e.target.value)) onChange([...value, e.target.value]);
          e.target.value = "";
        }}
        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold outline-none shadow-inner"
      >
        <option value="">Provision SME...</option>
        {team.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
    )}
  </div>
);

const KanbanColumn = ({ 
  status, 
  tasks, 
  state, 
  onUpdate, 
  onAddTask, 
  onEdit, 
  isDropTarget, 
  onDragEnter, 
  onDragLeave, 
  onDropTask 
}: any) => {
  const titles: Record<TaskStatus, string> = {
    todo: 'To Do', doing: 'In Progress', review: 'Review Gate', done: 'Completed', blocked: 'Blocked'
  };
  const statusColors: any = { todo: 'bg-slate-300', doing: 'bg-indigo-600', review: 'bg-amber-500', done: 'bg-emerald-500' };

  return (
    <div 
      onDragOver={(e) => {
        e.preventDefault();
        onDragEnter();
      }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        const taskId = e.dataTransfer.getData('taskId');
        onDropTask(taskId);
      }}
      className={`w-[22rem] shrink-0 flex flex-col rounded-[4rem] border transition-all duration-300 p-4 ${isDropTarget ? 'bg-indigo-50/50 border-indigo-400 ring-4 ring-indigo-100' : 'bg-slate-200/40 border-slate-300/30 backdrop-blur-3xl'}`}
    >
      <div className="p-8 flex items-center justify-between mb-4">
        <div className="flex items-center gap-5">
          <div className={`w-4 h-4 rounded-full ${statusColors[status]} shadow-xl shadow-current/50`}></div>
          <h4 className="text-[12px] font-black uppercase italic tracking-[0.3em] text-slate-900 leading-none">{titles[status]}</h4>
          <span className="text-[12px] font-black bg-white px-4 py-1.5 rounded-full border border-slate-100 shadow-md">{tasks.length}</span>
        </div>
        <button onClick={onAddTask} className="p-3 bg-white rounded-2xl border border-slate-100 shadow-xl text-slate-400 hover:text-indigo-600 transition-all hover:scale-110 active:scale-95"><Plus size={20}/></button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-8 px-4 pb-12 no-scrollbar">
        {tasks.map((t: WorkspaceTask) => {
          const assignee = state.team.find((tm: any) => tm.id === t.assigneeId);
          const isOverdue = t.dueDate && t.dueDate < new Date().toISOString().split('T')[0] && t.status !== 'done';
          return (
            <div 
              key={t.id} 
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('taskId', t.id);
                e.currentTarget.style.opacity = '0.4';
              }}
              onDragEnd={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
              className={`bg-white p-8 rounded-[3rem] border shadow-md hover:shadow-2xl hover:border-indigo-400 transition-all group cursor-move relative overflow-hidden ${isOverdue ? 'ring-2 ring-rose-500/50' : 'border-white'}`}
            >
              <div className={`absolute top-0 left-0 h-full w-2.5 rounded-l-[3rem] ${isOverdue ? 'bg-rose-500' : t.priority === 'high' ? 'bg-rose-500' : t.priority === 'medium' ? 'bg-amber-500' : 'bg-slate-300'}`}></div>
              
              <div className="absolute top-4 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={(e) => { e.stopPropagation(); onEdit(t); }} className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all"><Edit2 size={16} /></button>
              </div>

              {isOverdue && (
                <div className="flex items-center gap-1.5 mb-4 text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-3 py-1 rounded-full w-fit animate-pulse">
                   <AlertTriangle size={10} /> Overdue System Alert
                </div>
              )}
              
              <h5 onClick={() => onEdit(t)} className="text-xl font-black text-slate-900 italic tracking-tighter leading-tight group-hover:text-indigo-600 transition-colors mb-8">{t.title}</h5>
              
              <div className="flex items-center justify-between mt-auto">
                <div className="relative group/assignee" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-2 bg-slate-50 p-1.5 pr-4 rounded-2xl border border-slate-100 hover:border-indigo-400 hover:bg-white transition-all">
                    <img src={assignee?.avatar} className="w-8 h-8 rounded-xl border-2 border-white shadow-lg shrink-0" alt={assignee?.name} />
                    <select 
                      value={t.assigneeId || ''} 
                      onChange={e => onUpdate(t.id, { assigneeId: e.target.value })}
                      className="bg-transparent text-[9px] font-black uppercase text-slate-500 tracking-widest outline-none cursor-pointer min-w-[60px]"
                    >
                      {state.team.map((m: any) => <option key={m.id} value={m.id}>{m.name.split(' ')[0]}</option>)}
                    </select>
                  </div>
                </div>

                <div className={`text-[9px] font-black uppercase flex items-center gap-2 ${isOverdue ? 'text-rose-600' : 'text-slate-400'}`}>
                  <Clock size={12} className={isOverdue ? 'text-rose-600' : 'text-slate-300'} /> {t.dueDate || 'Unscheduled'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TaskModal = ({ task, team, onClose, onSave }: any) => {
  const [local, setLocal] = useState<Partial<WorkspaceTask>>(task);
  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-[100] flex items-center justify-center p-12">
      <div className="bg-white rounded-[5rem] shadow-2xl border border-white/10 p-16 w-full max-w-3xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-indigo-600 to-violet-700"></div>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-slate-950 rounded-3xl flex items-center justify-center text-indigo-400 italic shadow-2xl"><Edit2 size={32} /></div>
            <div>
              <h3 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900">Task Protocol</h3>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">Operational Unit Calibration</p>
            </div>
          </div>
          <button onClick={onClose} className="p-5 hover:bg-slate-100 rounded-[2rem] transition-all"><X size={36}/></button>
        </div>
        
        <div className="space-y-10">
          <ProjectSection label="Task Identity" value={local.title} onChange={(v: string) => setLocal({...local, title: v})} />
          <ProjectSection label="Execution Briefing" value={local.description} onChange={(v: string) => setLocal({...local, description: v})} multiline />
          
          <div className="grid grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={14}/> Operational Owner</label>
              <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-3xl p-2 pr-6 shadow-inner">
                <img src={team.find((m: any) => m.id === local.assigneeId)?.avatar} className="w-12 h-12 rounded-2xl border-2 border-white shadow-xl" alt="Owner" />
                <select 
                  value={local.assigneeId || ''} 
                  onChange={e => setLocal({...local, assigneeId: e.target.value})} 
                  className="flex-1 bg-transparent border-none text-sm font-bold text-slate-800 outline-none cursor-pointer"
                >
                  {team.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><TrendingUp size={14}/> Impact Level</label>
              <select 
                value={local.priority} 
                onChange={e => setLocal({...local, priority: e.target.value as any})} 
                className="w-full bg-slate-50 border border-slate-200 rounded-3xl px-8 py-5 text-sm font-bold outline-none shadow-inner"
              >
                <option value="low">Low Friction</option>
                <option value="medium">Standard Impact</option>
                <option value="high">Critical Path</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-4">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Calendar size={14}/> Mission Deadline</label>
            <input 
              type="date" value={local.dueDate || ''} 
              onChange={e => setLocal({...local, dueDate: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-3xl px-8 py-5 text-sm font-bold outline-none shadow-inner"
            />
          </div>
        </div>

        <div className="mt-16 flex gap-6">
          <button onClick={() => onSave(local)} className="flex-1 bg-indigo-600 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95">Synchronize Task unit</button>
          <button onClick={onClose} className="px-12 py-6 border-2 border-slate-200 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-slate-400 hover:bg-slate-50 transition-all">Abort</button>
        </div>
      </div>
    </div>
  );
};

export default WorkspacesView;
