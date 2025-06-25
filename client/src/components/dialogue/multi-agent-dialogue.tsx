import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/use-websocket";
import { Pause, Download, Play, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function MultiAgentDialogue() {
  const [messages, setMessages] = useState<any[]>([]);
  const [isDialogueActive, setIsDialogueActive] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: initialMessages } = useQuery({
    queryKey: ['/api/dialogue'],
    refetchInterval: 10000
  });

  const { lastMessage } = useWebSocket();

  const startDialogueMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/dialogue/start', { topic: "System improvement discussion" }),
    onSuccess: () => {
      setIsDialogueActive(true);
      toast({
        title: "Dialogue Started",
        description: "Multi-agent dialogue session has begun."
      });
    }
  });

  useEffect(() => {
    if (initialMessages) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  useEffect(() => {
    if (lastMessage?.type === 'new_dialogue_messages') {
      setMessages(prev => [...lastMessage.data, ...prev]);
    }
  }, [lastMessage]);

  const getAgentColor = (agentName: string) => {
    switch (agentName) {
      case 'Agent-Writer':
        return 'bg-blue-600';
      case 'Agent-Critic':
        return 'bg-amber-600';
      case 'Agent-Integrator':
        return 'bg-purple-600';
      default:
        return 'bg-slate-600';
    }
  };

  const getAgentIcon = (agentName: string) => {
    switch (agentName) {
      case 'Agent-Writer':
        return '✍️';
      case 'Agent-Critic':
        return '🔍';
      case 'Agent-Integrator':
        return '⚙️';
      default:
        return '🤖';
    }
  };

  const agentStats = [
    {
      name: 'Agent-Writer',
      status: 'active',
      description: 'Generates new cognitive strategies and prompt improvements',
      messages: messages.filter(m => m.agentName === 'Agent-Writer').length,
      successRate: 89
    },
    {
      name: 'Agent-Critic',
      status: 'active',
      description: 'Evaluates and critiques proposed strategies',
      messages: messages.filter(m => m.agentName === 'Agent-Critic').length,
      accuracy: 94
    },
    {
      name: 'Agent-Integrator',
      status: 'active',
      description: 'Merges and implements approved strategies',
      messages: messages.filter(m => m.agentName === 'Agent-Integrator').length,
      integrationRate: 91
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
      {/* Agent Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Active Agents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {agentStats.map((agent) => (
              <div 
                key={agent.name}
                className={`p-3 rounded-lg border ${getAgentColor(agent.name).replace('bg-', 'border-')} bg-opacity-10`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{agent.name}</span>
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                </div>
                <p className="text-xs text-slate-400 mb-2">{agent.description}</p>
                <div className="text-xs space-y-1">
                  <div className="text-slate-400">
                    Messages: <span className="text-white">{agent.messages}</span>
                  </div>
                  {'successRate' in agent && (
                    <div className="text-slate-400">
                      Success Rate: <span className="text-emerald-400">{agent.successRate}%</span>
                    </div>
                  )}
                  {'accuracy' in agent && (
                    <div className="text-slate-400">
                      Accuracy: <span className="text-emerald-400">{agent.accuracy}%</span>
                    </div>
                  )}
                  {'integrationRate' in agent && (
                    <div className="text-slate-400">
                      Integration Rate: <span className="text-emerald-400">{agent.integrationRate}%</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dialogue Stream */}
      <div className="lg:col-span-3">
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Live Dialogue Stream</CardTitle>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startDialogueMutation.mutate()}
                  disabled={startDialogueMutation.isPending || isDialogueActive}
                >
                  <Play className="w-4 h-4 mr-1" />
                  Start
                </Button>
                <Button variant="outline" size="sm" disabled>
                  <Pause className="w-4 h-4 mr-1" />
                  Pause
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-96 overflow-y-auto space-y-4">
              {messages.length > 0 ? (
                messages.map((message) => (
                  <div key={message.id} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 ${getAgentColor(message.agentName)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-xs">
                        {getAgentIcon(message.agentName)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-sm">{message.agentName}</span>
                        <span className="text-xs text-slate-400">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                        <Badge 
                          variant="secondary" 
                          className="text-xs"
                        >
                          {message.messageType}
                        </Badge>
                      </div>
                      <div className="bg-slate-700 rounded-lg p-3 text-sm">
                        {message.message}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No dialogue messages yet</p>
                  <p className="text-sm mt-1">Start a dialogue session to see agent conversations</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
