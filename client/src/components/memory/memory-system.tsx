import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  Folder, 
  FolderOpen, 
  File, 
  Edit, 
  History,
  TrendingUp,
  Clock,
  Activity
} from "lucide-react";

export function MemorySystem() {
  const [selectedStrategyId, setSelectedStrategyId] = useState<number | null>(null);

  const { data: strategies } = useQuery({
    queryKey: ['/api/memory/strategies'],
    refetchInterval: 10000
  });

  const selectedStrategy = selectedStrategyId 
    ? strategies?.find((s: any) => s.id === selectedStrategyId)
    : strategies?.[0];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-600';
      case 'experimental':
        return 'bg-amber-600';
      case 'deprecated':
        return 'bg-slate-600';
      default:
        return 'bg-slate-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <File className="w-4 h-4 text-emerald-400" />;
      case 'experimental':
        return <File className="w-4 h-4 text-amber-400" />;
      case 'deprecated':
        return <File className="w-4 h-4 text-slate-500" />;
      default:
        return <File className="w-4 h-4 text-slate-400" />;
    }
  };

  const categorizedStrategies = strategies?.reduce((acc: any, strategy: any) => {
    if (!acc[strategy.category]) {
      acc[strategy.category] = [];
    }
    acc[strategy.category].push(strategy);
    return acc;
  }, {}) || {};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Memory Tree */}
      <Card>
        <CardHeader>
          <CardTitle>Memory Tree</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm space-y-2">
            {Object.entries(categorizedStrategies).map(([category, strategies]: [string, any]) => (
              <div key={category}>
                <div className="flex items-center space-x-2 cursor-pointer mb-2">
                  <FolderOpen className="w-4 h-4 text-blue-400" />
                  <span className="font-medium">{category}</span>
                  <span className="text-xs text-slate-400">({strategies.length})</span>
                </div>
                <div className="ml-6 space-y-2">
                  {strategies.map((strategy: any) => (
                    <div
                      key={strategy.id}
                      onClick={() => setSelectedStrategyId(strategy.id)}
                      className={`flex items-center space-x-2 cursor-pointer p-2 rounded transition-colors ${
                        selectedStrategyId === strategy.id ? 'bg-blue-600' : 'hover:bg-slate-700'
                      }`}
                    >
                      {getStatusIcon(strategy.status)}
                      <span className="flex-1">{strategy.name}</span>
                      <Badge className={`text-xs ${getStatusColor(strategy.status)}`}>
                        {strategy.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Memory Details */}
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedStrategy?.name || 'Select a Strategy'}</CardTitle>
                {selectedStrategy && (
                  <p className="text-sm text-slate-400 mt-1">
                    {selectedStrategy.category} • Version {selectedStrategy.id} • {selectedStrategy.status}
                  </p>
                )}
              </div>
              {selectedStrategy && (
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <History className="w-4 h-4 mr-1" />
                    History
                  </Button>
                  <Button size="sm">
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedStrategy ? (
              <div className="space-y-6">
                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Created:</span>
                    <span className="ml-2">
                      {new Date(selectedStrategy.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Last Modified:</span>
                    <span className="ml-2">
                      {new Date(selectedStrategy.updatedAt).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Success Rate:</span>
                    <span className="ml-2 text-emerald-400">
                      {selectedStrategy.successRate.toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Usage Count:</span>
                    <span className="ml-2">{selectedStrategy.usageCount} times</span>
                  </div>
                </div>

                {/* Strategy Content */}
                <div>
                  <h4 className="font-medium mb-2">Strategy Content</h4>
                  <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm max-h-64 overflow-y-auto">
                    <pre className="text-slate-200 whitespace-pre-wrap">
                      {selectedStrategy.content}
                    </pre>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div>
                  <h4 className="font-medium mb-2">Performance Metrics</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-700 rounded-lg p-3 text-center">
                      <div className="text-2xl font-semibold text-emerald-400 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 mr-1" />
                        {selectedStrategy.successRate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-slate-400">Accuracy</div>
                    </div>
                    <div className="bg-slate-700 rounded-lg p-3 text-center">
                      <div className="text-2xl font-semibold text-blue-400 flex items-center justify-center">
                        <Clock className="w-6 h-6 mr-1" />
                        2.3s
                      </div>
                      <div className="text-xs text-slate-400">Avg Response Time</div>
                    </div>
                    <div className="bg-slate-700 rounded-lg p-3 text-center">
                      <div className="text-2xl font-semibold text-purple-400 flex items-center justify-center">
                        <Activity className="w-6 h-6 mr-1" />
                        {selectedStrategy.usageCount}
                      </div>
                      <div className="text-xs text-slate-400">Usage Count</div>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                {selectedStrategy.tags && (
                  <div>
                    <h4 className="font-medium mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedStrategy.tags.map((tag: string, index: number) => (
                        <Badge key={index} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-400 py-8">
                <Folder className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Select a strategy from the memory tree to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
