import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock,
  TrendingUp,
  FlaskRound,
  Plus
} from "lucide-react";

export function TestSimulation() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: testCases } = useQuery({
    queryKey: ['/api/test-cases'],
    refetchInterval: 10000
  });

  const runTestMutation = useMutation({
    mutationFn: (testId: number) => apiRequest('POST', `/api/test-cases/${testId}/run`),
    onSuccess: (data, testId) => {
      toast({
        title: "Test Completed",
        description: `Test case ${testId} ${data.status === 'passed' ? 'passed' : 'failed'}`,
        variant: data.status === 'passed' ? 'default' : 'destructive'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/test-cases'] });
    }
  });

  const generateTestMutation = useMutation({
    mutationFn: (data: { category: string; difficulty: string }) => 
      apiRequest('POST', '/api/test-cases/generate', data),
    onSuccess: () => {
      toast({
        title: "Test Case Generated",
        description: "New test case has been created successfully."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/test-cases'] });
    }
  });

  const categories = [...new Set(testCases?.map((tc: any) => tc.category) || [])];
  const filteredTests = selectedCategory === 'all' 
    ? testCases || []
    : testCases?.filter((tc: any) => tc.category === selectedCategory) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return 'text-emerald-400';
      case 'failed':
        return 'text-red-400';
      case 'pending':
        return 'text-amber-400';
      default:
        return 'text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-3 h-3" />;
      case 'failed':
        return <XCircle className="w-3 h-3" />;
      case 'pending':
        return <Clock className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'math':
        return 'bg-blue-600';
      case 'code':
        return 'bg-emerald-600';
      case 'nlp':
        return 'bg-purple-600';
      default:
        return 'bg-slate-600';
    }
  };

  const totalTests = testCases?.length || 0;
  const passedTests = testCases?.filter((tc: any) => tc.status === 'passed').length || 0;
  const failedTests = testCases?.filter((tc: any) => tc.status === 'failed').length || 0;
  const successRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      {/* Test Suite Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Tests</p>
                <p className="text-2xl font-semibold mt-1">{totalTests}</p>
              </div>
              <FlaskRound className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Passed</p>
                <p className="text-2xl font-semibold mt-1 text-emerald-400">{passedTests}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Failed</p>
                <p className="text-2xl font-semibold mt-1 text-red-400">{failedTests}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Success Rate</p>
                <p className="text-2xl font-semibold mt-1 text-emerald-400">{successRate}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Test Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Test Results</CardTitle>
            <div className="flex items-center space-x-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => generateTestMutation.mutate({ 
                  category: selectedCategory === 'all' ? 'Math' : selectedCategory, 
                  difficulty: 'medium' 
                })}
                disabled={generateTestMutation.isPending}
              >
                <Plus className="w-4 h-4 mr-2" />
                Generate Test
              </Button>
              <Button size="sm" variant="default">
                <Play className="w-4 h-4 mr-2" />
                Run All Tests
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredTests.length > 0 ? (
              filteredTests.map((testCase: any) => (
                <div key={testCase.id} className="border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`${getStatusColor(testCase.status)} flex items-center`}>
                        {getStatusIcon(testCase.status)}
                      </div>
                      <span className="font-medium">{testCase.name}</span>
                      <Badge className={getCategoryColor(testCase.category)}>
                        {testCase.category}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className={getStatusColor(testCase.status)}>
                        {testCase.status}
                      </span>
                      {testCase.executionTime && (
                        <span className="text-slate-400">
                          {testCase.executionTime.toFixed(2)}s
                        </span>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => runTestMutation.mutate(testCase.id)}
                        disabled={runTestMutation.isPending}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Run
                      </Button>
                    </div>
                  </div>
                  {testCase.description && (
                    <div className="text-sm text-slate-400 mb-2">
                      {testCase.description}
                    </div>
                  )}
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        testCase.status === 'passed' ? 'bg-emerald-400' :
                        testCase.status === 'failed' ? 'bg-red-400' :
                        'bg-amber-400'
                      }`} 
                      style={{ 
                        width: testCase.status === 'passed' ? '100%' : 
                               testCase.status === 'failed' ? '100%' : '50%' 
                      }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 py-8">
                <FlaskRound className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No test cases found</p>
                {selectedCategory !== 'all' && (
                  <p className="text-sm mt-1">Try selecting a different category or "All Categories"</p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
