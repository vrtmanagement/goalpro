
export type GoalLevel = 'year' | 'quarter' | 'month' | 'week' | 'day';
export type UserRole = 'Admin' | 'Employee' | 'Leader';

export interface Goal {
  id: string;
  text: string;
  completed: boolean;
  level: GoalLevel;
  parentId?: string;
  details?: string;
  timeline?: string;
}

export interface DailySchedule {
  time: string;
  activity: string;
}

export interface ReflectionData {
  accomplishments: string;
  mistakes: string;
  lessons: string;
  forgotten: string;
  prevention: string;
  energyPeaks: string;
  bigRocksTomorrow: string;
}

export type TaskStatus = 'todo' | 'doing' | 'review' | 'done' | 'blocked';
export type ProjectStatus = 'draft' | 'ready' | 'launched' | 'completed' | 'archived';

export interface TeamMember {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  email: string;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
}

export interface ProjectChatterEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  type: 'comment' | 'activity';
}

export interface WorkspaceTask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
  linkedGoalId?: string;
  linkedGoalLevel?: GoalLevel;
  assigneeId?: string;
  prerequisiteId?: string;
  dueDate?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  emailNotificationSent?: boolean;
}

export interface ProjectPhases {
  phase0?: string; // Communication plan & GRPI Tool
  phase1?: string;
  phase2?: string;
  phase3?: string;
  phase4?: string;
  phase5?: string;
  phase6?: string;
  phase7?: string;
}

export interface WorkspaceProject {
  id: string;
  name: string;
  status: ProjectStatus;
  dateCreated: string;
  
  // Mandatory Template Sections
  businessCase: string;
  problemStatement: string;
  objective: string;
  keyResults: string;
  inScope: string;
  outOfScope: string;
  benefits: string;
  
  // Team
  champion: string;
  leadId: string;
  smeIds: string[]; // Subject Matter Experts (IDs)
  
  // Review Timeline
  phases: ProjectPhases;
  
  tasks: WorkspaceTask[];
  chatter: ProjectChatterEntry[];
}

export interface EmailLog {
  id: string;
  recipientEmail: string;
  subject: string;
  body: string;
  sentAt: string;
  taskId: string;
  type: 'overdue_alert' | 'assignment';
}

export interface Workspace {
  id: string;
  name: string;
  projects: WorkspaceProject[];
}

export interface ProfileData {
  firstName: string;
  lastName: string;
  displayName: string;
  username: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  country: string;
  city: string;
  language: string;
  agreedTerms: boolean;
  profilePhoto: string;
  coverPhoto: string;
  headline: string;
  bio: string;
  about: string;
  profession: string;
  industry: string;
  company: string;
  website: string;
  workplace: string;
  jobTitle: string;
  experience: string;
  education: string;
  certifications: string;
  skills: string;
  portfolio: string;
  achievements: string;
  testimonials: string;
  mediaMentions: string;
  speakingEvents: string;
  interests: string;
  topicsToFollow: string;
  communities: string;
  tags: string;
  targetConnections: string;
  pinnedPost: string;
  featuredPosts: string;
  featuredArticles: string;
  featuredVideos: string;
  featuredLinks: string;
  highlights: string;
  contactMethod: string;
  businessEmail: string;
  whatsapp: string;
  bookingLink: string;
  dmPreference: string;
  ctaButton: string;
  primaryOffer: string;
  twoFactorEnabled: boolean;
  recoveryEmail: string;
  recoveryPhone: string;
  securityQuestions: string;
  verificationId: string;
  accountType: 'Personal' | 'Business';
  businessCategory: string;
  businessAddress: string;
  paymentDetails: string;
  taxDetails: string;
  productsToSell: string;
}

export interface PlanningState {
  currentYear: number;
  currentUser: TeamMember; 
  yearlyGoals: Goal[];
  quarterlyGoals: Goal[];
  monthlyGoals: Goal[];
  weeklyGoals: Goal[];
  dailyGoals: Goal[];
  dailyPriorities: string[];
  schedule: DailySchedule[];
  reflection: ReflectionData;
  workspaces: Workspace[];
  team: TeamMember[];
  profile: ProfileData;
  emailLogs: EmailLog[];
}
