import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/use-websocket";
import { useEffect, useState } from "react";
import { 
  Bot, 
  GitBranch, 
  FlaskRound, 
  HardDrive,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Zap
} from "lucide-react";
import type { SystemStats, RecentActivity, AgentStatus } from "@/lib/types";

export function OverviewDashboard() {
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  
  const { data: initialStats } = useQuery({
    queryKey: ['/api/system/stats'],
    refetchInterval: 5000
  });

  const { data: reasoningLogs } = useQuery({
    queryKey: ['/api/reasoning-logs'],
    refetchInterval: 10000
  });

  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (initialStats && typeof initialStats === 'object') {
      setSystemStats(initialStats as SystemStats);
    }
  }, [initialStats]);

  useEffect(() => {
    if (lastMessage) {
      switch (lastMessage.type) {
        case 'system_stats_update':
          setSystemStats(lastMessage.data);
          break;
        case 'new_reasoning_logs':
          const newActivities = lastMessage.data.map((log: any) => ({
            id: log.id,
            type: 'reasoning',
            message: `${log.agentName}: ${typeof log.content === 'string' ? log.content.substring(0, 80) : JSON.stringify(log.content).substring(0, 80)}...`,
            timestamp: new Date(log.timestamp),
            agent: log.agentName
          }));
          setRecentActivities(prev => [...newActivities, ...prev].slice(0, 10));
          break;
      }
    }
  }, [lastMessage]);

  useEffect(() => {
    if (reasoningLogs && Array.isArray(reasoningLogs) && reasoningLogs.length > 0) {
      const activities = reasoningLogs.slice(0, 5).map((log: any) => ({
        id: log.id,
        type: 'reasoning',
        message: `${log.agentName}: ${typeof log.content === 'string' ? log.content.substring(0, 80) : JSON.stringify(log.content).substring(0, 80)}...`,
        timestamp: new Date(log.timestamp),
        agent: log.agentName
      }));
      setRecentActivities(activities);
    }
  }, [reasoningLogs]);

  const agentStatuses: AgentStatus[] = [
    {
      name: 'Agent-Writer',
      status: 'active',
      activity: 'Generating new strategies',
      color: 'bg-blue-600',
      icon: 'pen'
    },
    {
      name: 'Agent-Critic',
      status: 'active',
      activity: 'Evaluating proposals',
      color: 'bg-amber-600',
      icon: 'search'
    },
    {
      name: 'Agent-Integrator',
      status: 'idle',
      activity: 'Waiting for input',
      color: 'bg-purple-600',
      icon: 'cogs'
    }
  ];

  return (
    <div className="space-y-8">
      {/* System Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Active Agents</p>
                <p className="text-2xl font-semibold mt-1">
                  {systemStats?.activeAgents || 3}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-emerald-400 mr-1" />
              <span className="text-emerald-400">+1</span>
              <span className="text-slate-400 ml-1">from last hour</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Prompt Versions</p>
                <p className="text-2xl font-semibold mt-1">
                  {systemStats?.totalPromptVersions || 47}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-600 rounded-lg flex items-center justify-center">
                <GitBranch className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-emerald-400 mr-1" />
              <span className="text-emerald-400">+3</span>
              <span className="text-slate-400 ml-1">today</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Test Cases</p>
                <p className="text-2xl font-semibold mt-1">
                  {systemStats?.totalTestCases || 156}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-600 rounded-lg flex items-center justify-center">
                <FlaskRound className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <CheckCircle className="w-4 h-4 text-emerald-400 mr-1" />
              <span className="text-emerald-400">92%</span>
              <span className="text-slate-400 ml-1">success rate</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Memory Usage</p>
                <p className="text-2xl font-semibold mt-1">
                  {systemStats?.memoryUsage || 847} MB
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                <HardDrive className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-slate-400">68%</span>
              <span className="text-slate-400 ml-1">of 1.2 GB</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Live Meta-Loop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.length > 0 ? (
                recentActivities.map((activity, index) => (
                  <div key={`activity-${activity.id}-${index}`} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{activity.message}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(activity.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Live Meta-Loop Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Live Meta-Loop</CardTitle>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-slate-400">Running</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {agentStatuses.map((agent) => (
                <div key={agent.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 ${agent.color} rounded-lg flex items-center justify-center`}>
                      {agent.icon === 'pen' && <Zap className="w-4 h-4 text-white" />}
                      {agent.icon === 'search' && <AlertTriangle className="w-4 h-4 text-white" />}
                      {agent.icon === 'cogs' && <CheckCircle className="w-4 h-4 text-white" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{agent.name}</p>
                      <p className="text-xs text-slate-400">{agent.activity}</p>
                    </div>
                  </div>
                  <Badge 
                    variant={agent.status === 'active' ? 'default' : 'secondary'}
                    className={agent.status === 'active' ? 'bg-emerald-600' : 'bg-amber-600'}
                  >
                    {agent.status === 'active' ? 'Active' : 'Waiting'}
                  </Badge>
                </div>
              ))}

              <div className="bg-slate-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Current Iteration</span>
                  <span className="text-sm text-slate-400">#247</span>
                </div>
                <div className="w-full bg-slate-600 rounded-full h-2 mb-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '67%' }}></div>
                </div>
                <p className="text-xs text-slate-400">Estimated completion: 3m 42s</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
