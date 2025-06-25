import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Download, Filter } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";
import { useEffect } from "react";

export function ReasoningLogs() {
  const [selectedAgent, setSelectedAgent] = useState<string>("all");
  const [logs, setLogs] = useState<any[]>([]);

  const { data: initialLogs } = useQuery({
    queryKey: ['/api/reasoning-logs', selectedAgent !== 'all' ? `?agent=${selectedAgent}` : ''],
    refetchInterval: 10000
  });

  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (initialLogs) {
      setLogs(initialLogs);
    }
  }, [initialLogs]);

  useEffect(() => {
    if (lastMessage?.type === 'new_reasoning_logs') {
      setLogs(prev => [...lastMessage.data, ...prev]);
    }
  }, [lastMessage]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-emerald-600';
      case 'FAILURE':
        return 'bg-red-600';
      case 'WARNING':
        return 'bg-amber-600';
      default:
        return 'bg-slate-600';
    }
  };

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

  const filteredLogs = selectedAgent === 'all' 
    ? logs 
    : logs.filter(log => log.agentName === selectedAgent);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Reasoning Logs</CardTitle>
          <div className="flex items-center space-x-4">
            <Select value={selectedAgent} onValueChange={setSelectedAgent}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by agent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Agents</SelectItem>
                <SelectItem value="Agent-Writer">Agent-Writer</SelectItem>
                <SelectItem value="Agent-Critic">Agent-Critic</SelectItem>
                <SelectItem value="Agent-Integrator">Agent-Integrator</SelectItem>
                <SelectItem value="Meta-Compiler">Meta-Compiler</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export Logs
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[600px] overflow-y-auto">
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log) => (
              <div key={log.id} className="border border-slate-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge className={getAgentColor(log.agentName)}>
                      {log.agentName}
                    </Badge>
                    <span className="text-slate-400 text-xs">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <Badge className={getStatusColor(log.status)}>
                    {log.status}
                  </Badge>
                </div>
                <div className="bg-slate-900 rounded p-3 text-xs font-mono">
                  <div className="text-slate-400 mb-2">STEP: {log.step}</div>
                  <div className="text-slate-200 whitespace-pre-wrap">{log.content}</div>
                  {log.metadata?.reasoning && (
                    <>
                      <div className="text-slate-400 mb-2 mt-3">REASONING:</div>
                      <div className="text-slate-200 whitespace-pre-wrap">{log.metadata.reasoning}</div>
                    </>
                  )}
                  {log.metadata?.confidence && (
                    <div className="text-slate-400 mt-2">
                      Confidence: {(log.metadata.confidence * 100).toFixed(1)}%
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-slate-400 py-8">
              <Filter className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No reasoning logs found</p>
              {selectedAgent !== 'all' && (
                <p className="text-sm mt-1">Try selecting a different agent or "All Agents"</p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
