export interface SystemStats {
  id: number;
  activeAgents: number;
  totalPromptVersions: number;
  totalTestCases: number;
  memoryUsage: number;
  uptime: number;
  updatedAt: Date;
}

export interface RecentActivity {
  id: string;
  type: string;
  message: string;
  timestamp: Date;
  agent?: string;
}

export interface AgentStatus {
  name: string;
  status: 'active' | 'idle' | 'error';
  activity: string;
  color: string;
  icon: string;
}

export interface MetaLoopStatus {
  isRunning: boolean;
  currentIteration: number;
  progress: number;
  estimatedCompletion: string;
}
