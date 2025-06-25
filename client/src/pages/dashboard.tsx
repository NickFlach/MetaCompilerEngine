import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { OverviewDashboard } from "@/components/dashboard/overview";
import { ReasoningLogs } from "@/components/reasoning/reasoning-logs";
import { PromptEditor } from "@/components/prompts/prompt-editor";
import { MultiAgentDialogue } from "@/components/dialogue/multi-agent-dialogue";
import { MemorySystem } from "@/components/memory/memory-system";
import { TestSimulation } from "@/components/testing/test-simulation";
import { SafetyControls } from "@/components/safety/safety-controls";
import { Button } from "@/components/ui/button";
import { Brain, Pause, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";

type TabType = 'dashboard' | 'reasoning' | 'prompts' | 'dialogue' | 'memory' | 'testing' | 'safety';

const tabTitles: Record<TabType, string> = {
  dashboard: 'System Dashboard',
  reasoning: 'Reasoning Logs',
  prompts: 'Prompt Editor',
  dialogue: 'Multi-Agent Dialogue',
  memory: 'Memory System',
  testing: 'Test Simulation',
  safety: 'Safety Controls'
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const { toast } = useToast();

  const emergencyStopMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/meta-compiler/emergency-stop'),
    onSuccess: () => {
      toast({
        title: "Emergency Pause Activated",
        description: "All meta-compiler processes have been halted.",
        variant: "destructive"
      });
    }
  });

  const handleEmergencyStop = () => {
    emergencyStopMutation.mutate();
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <OverviewDashboard />;
      case 'reasoning':
        return <ReasoningLogs />;
      case 'prompts':
        return <PromptEditor />;
      case 'dialogue':
        return <MultiAgentDialogue />;
      case 'memory':
        return <MemorySystem />;
      case 'testing':
        return <TestSimulation />;
      case 'safety':
        return <SafetyControls />;
      default:
        return <OverviewDashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900 text-slate-100">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-semibold">{tabTitles[activeTab]}</h2>
              <div className="flex items-center space-x-2 text-sm text-slate-400">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Meta-Compiler Running</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="destructive" 
                onClick={handleEmergencyStop}
                disabled={emergencyStopMutation.isPending}
              >
                <Pause className="w-4 h-4 mr-2" />
                Emergency Pause
              </Button>
              <Button variant="outline" size="icon">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
}
