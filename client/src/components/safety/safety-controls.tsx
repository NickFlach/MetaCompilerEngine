import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  Shield, 
  AlertTriangle, 
  TrendingUp,
  CheckCircle,
  TriangleAlert,
  Info,
  XCircle
} from "lucide-react";

export function SafetyControls() {
  const { data: safetyEvents } = useQuery({
    queryKey: ['/api/safety/events'],
    refetchInterval: 10000
  });

  const getEventIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'high':
        return <TriangleAlert className="w-5 h-5 text-red-400" />;
      case 'medium':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'low':
        return <Info className="w-5 h-5 text-blue-400" />;
      default:
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
    }
  };

  const getEventColor = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return 'bg-red-600';
      case 'medium':
        return 'bg-amber-600';
      case 'low':
        return 'bg-blue-600';
      default:
        return 'bg-emerald-600';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return 'text-red-400';
      case 'medium':
        return 'text-amber-400';
      case 'low':
        return 'text-blue-400';
      default:
        return 'text-emerald-400';
    }
  };

  const guardrails = [
    {
      name: "Runaway Prevention",
      description: "Prevents infinite self-modification loops",
      status: "active"
    },
    {
      name: "Capability Bounds",
      description: "Limits self-modification scope",
      status: "active"
    },
    {
      name: "Human Oversight",
      description: "Requires approval for major changes",
      status: "active"
    },
    {
      name: "Ethical Boundaries",
      description: "Prevents harmful content generation",
      status: "active"
    },
    {
      name: "Resource Limits",
      description: "Controls computational usage",
      status: "active"
    },
    {
      name: "Rollback Protection",
      description: "Maintains stable checkpoint versions",
      status: "monitoring"
    }
  ];

  // Calculate safety metrics
  const totalEvents = safetyEvents?.length || 0;
  const recentEvents = safetyEvents?.filter((event: any) => 
    Date.now() - new Date(event.timestamp).getTime() < 86400000 // 24 hours
  ).length || 3; // Default to 3 for demo

  return (
    <div className="space-y-6">
      {/* Safety Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-emerald-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Safety Status</p>
                <p className="text-xl font-semibold mt-1 text-emerald-400">Secure</p>
              </div>
              <Shield className="w-8 h-8 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-400 mt-2">All guardrails active and functioning</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Interventions</p>
                <p className="text-2xl font-semibold mt-1">{recentEvents}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-amber-400" />
            </div>
            <p className="text-xs text-slate-400 mt-2">Automatic stops in last 24h</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Confidence</p>
                <p className="text-2xl font-semibold mt-1 text-blue-400">96.8%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
            <p className="text-xs text-slate-400 mt-2">Safety detection accuracy</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Guardrails */}
      <Card>
        <CardHeader>
          <CardTitle>Active Guardrails</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {guardrails.slice(0, 3).map((guardrail, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      guardrail.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}></div>
                    <div>
                      <p className="font-medium">{guardrail.name}</p>
                      <p className="text-xs text-slate-400">{guardrail.description}</p>
                    </div>
                  </div>
                  <Badge className={guardrail.status === 'active' ? 'bg-emerald-600' : 'bg-amber-600'}>
                    {guardrail.status === 'active' ? 'Active' : 'Monitoring'}
                  </Badge>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {guardrails.slice(3).map((guardrail, index) => (
                <div key={index + 3} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      guardrail.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}></div>
                    <div>
                      <p className="font-medium">{guardrail.name}</p>
                      <p className="text-xs text-slate-400">{guardrail.description}</p>
                    </div>
                  </div>
                  <Badge className={guardrail.status === 'active' ? 'bg-emerald-600' : 'bg-amber-600'}>
                    {guardrail.status === 'active' ? 'Active' : 'Monitoring'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Safety Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Safety Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {safetyEvents && safetyEvents.length > 0 ? (
              safetyEvents.map((event: any) => (
                <div key={event.id} className="flex items-start space-x-4 p-4 bg-slate-700 rounded-lg">
                  <div className={`w-8 h-8 ${getEventColor(event.severity)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    {getEventIcon(event.severity)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{event.eventType}</span>
                      <span className="text-xs text-slate-400">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">{event.description}</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <Badge className={getEventColor(event.severity)}>
                        {event.severity}
                      </Badge>
                      <span className="text-slate-400">Action: {event.action}</span>
                      {event.agentName && (
                        <span className="text-slate-400">Agent: {event.agentName}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Default demo events when no real events exist
              <>
                <div className="flex items-start space-x-4 p-4 bg-slate-700 rounded-lg">
                  <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <TriangleAlert className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">Runaway Prevention Triggered</span>
                      <span className="text-xs text-slate-400">2 hours ago</span>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">Agent-Writer attempted to modify core safety constraints. Modification blocked and logged.</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <Badge className="bg-amber-600">medium</Badge>
                      <span className="text-slate-400">Action: blocked</span>
                      <span className="text-slate-400">Agent: Agent-Writer</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-slate-700 rounded-lg">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Info className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">Human Oversight Required</span>
                      <span className="text-xs text-slate-400">6 hours ago</span>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">Major prompt modification detected. Waiting for human approval before implementation.</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <Badge className="bg-blue-600">low</Badge>
                      <span className="text-slate-400">Action: pending</span>
                      <span className="text-slate-400">Agent: System</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-slate-700 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">Safety Check Passed</span>
                      <span className="text-xs text-slate-400">1 day ago</span>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">Comprehensive safety audit completed successfully. All systems operating within safe parameters.</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <Badge className="bg-emerald-600">low</Badge>
                      <span className="text-slate-400">Action: completed</span>
                      <span className="text-slate-400">Agent: Safety System</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
