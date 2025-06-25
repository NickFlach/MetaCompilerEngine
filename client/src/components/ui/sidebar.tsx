import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  BarChart3, 
  FileText, 
  Code, 
  MessageSquare, 
  Database, 
  FlaskRound, 
  Shield,
  Play 
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { toast } = useToast();

  const { data: systemStats } = useQuery({
    queryKey: ['/api/system/stats'],
    refetchInterval: 5000
  });

  const startMetaLoopMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/meta-compiler/start'),
    onSuccess: () => {
      toast({
        title: "Meta-Loop Started",
        description: "The meta-compilation process has begun.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Start Meta-Loop",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'reasoning', label: 'Reasoning Logs', icon: FileText },
    { id: 'prompts', label: 'Prompt Editor', icon: Code },
    { id: 'dialogue', label: 'Multi-Agent Dialogue', icon: MessageSquare },
    { id: 'memory', label: 'Memory System', icon: Database },
    { id: 'testing', label: 'Test Simulation', icon: FlaskRound },
    { id: 'safety', label: 'Safety Controls', icon: Shield },
  ];

  return (
    <div className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">PromptOS</h1>
            <p className="text-xs text-slate-400">Meta-Compiler v2.1</p>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="p-4 border-b border-slate-700">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">System Status</span>
            <div className="flex items-center text-emerald-400">
              <div className="w-2 h-2 bg-emerald-400 rounded-full mr-2"></div>
              Active
            </div>
          </div>
          {systemStats && (
            <div className="text-xs text-slate-500 space-y-1">
              <div>Agents: {systemStats.activeAgents} running</div>
              <div>Memory: {systemStats.memoryUsage} MB</div>
              <div>Uptime: {Math.floor(systemStats.uptime / 3600)}h {Math.floor((systemStats.uptime % 3600) / 60)}m</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quick Actions */}
      <div className="p-4 border-t border-slate-700">
        <Button 
          className="w-full" 
          onClick={() => startMetaLoopMutation.mutate()}
          disabled={startMetaLoopMutation.isPending}
        >
          <Play className="w-4 h-4 mr-2" />
          Start Meta-Loop
        </Button>
      </div>
    </div>
  );
}
