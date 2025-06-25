import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Undo, History } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function PromptEditor() {
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);
  const [editedContent, setEditedContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: promptVersions } = useQuery({
    queryKey: ['/api/prompts'],
    refetchInterval: 10000
  });

  const { data: currentPrompt } = useQuery({
    queryKey: ['/api/prompts/current']
  });

  const saveVersionMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/prompts', data),
    onSuccess: () => {
      toast({
        title: "Prompt Saved",
        description: "New prompt version has been created successfully."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/prompts'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Save",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const selectedVersion = selectedVersionId 
    ? promptVersions?.find((v: any) => v.id === selectedVersionId)
    : currentPrompt;

  const handleVersionSelect = (version: any) => {
    setSelectedVersionId(version.id);
    setEditedContent(version.content);
  };

  const handleSave = () => {
    if (!editedContent.trim()) {
      toast({
        title: "Invalid Content",
        description: "Prompt content cannot be empty.",
        variant: "destructive"
      });
      return;
    }

    const currentVersion = selectedVersion?.version || "v1.0";
    const versionMatch = currentVersion.match(/v(\d+)\.(\d+)/);
    const major = versionMatch ? parseInt(versionMatch[1]) : 1;
    const minor = versionMatch ? parseInt(versionMatch[2]) + 1 : 1;
    const newVersion = `v${major}.${minor}`;

    saveVersionMutation.mutate({
      version: newVersion,
      content: editedContent,
      description: "Manual edit via prompt editor",
      status: "experimental",
      createdBy: "Human"
    });
  };

  const handleRollback = () => {
    if (selectedVersion) {
      setEditedContent(selectedVersion.content);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Version History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <History className="w-5 h-5 mr-2" />
            Version History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {promptVersions && promptVersions.length > 0 ? (
              promptVersions.map((version: any) => (
                <div
                  key={version.id}
                  onClick={() => handleVersionSelect(version)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedVersionId === version.id || (!selectedVersionId && version.status === 'active')
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">
                      {version.version} {version.status === 'active' && '(Current)'}
                    </span>
                    <span className="text-xs opacity-75">
                      {new Date(version.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs opacity-90 mt-1 truncate">
                    {version.description || 'No description'}
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${
                        version.status === 'active' ? 'bg-emerald-600' :
                        version.status === 'experimental' ? 'bg-amber-600' :
                        'bg-slate-600'
                      }`}
                    >
                      {version.status}
                    </Badge>
                    {version.successRate > 0 && (
                      <span className="text-xs opacity-75">
                        {version.successRate.toFixed(1)}% success
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 py-8">
                <p>No prompt versions found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Editor */}
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <CardTitle>Prompt Editor</CardTitle>
                {selectedVersion && (
                  <Badge className="bg-blue-600">
                    {selectedVersion.version}
                  </Badge>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleRollback}
                  disabled={!selectedVersion}
                >
                  <Undo className="w-4 h-4 mr-1" />
                  Rollback
                </Button>
                <Button 
                  size="sm"
                  onClick={handleSave}
                  disabled={saveVersionMutation.isPending || !editedContent.trim()}
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save Version
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-full">
            <div className="space-y-4 h-full flex flex-col">
              <Textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                placeholder="Enter system prompt..."
                className="flex-1 min-h-96 font-mono text-sm resize-none"
              />
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>
                  Last modified by {selectedVersion?.createdBy || 'Unknown'} • {' '}
                  {selectedVersion?.createdAt 
                    ? new Date(selectedVersion.createdAt).toLocaleString()
                    : 'Never'
                  }
                </span>
                <span>{editedContent.length} characters</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
