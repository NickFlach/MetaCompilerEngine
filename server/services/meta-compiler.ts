import { storage } from "../storage";
import { openaiService } from "./openai";
import { InsertReasoningLog, InsertPromptVersion, InsertSafetyEvent } from "@shared/schema";

export interface MetaCompilerSession {
  id: string;
  status: 'idle' | 'running' | 'paused' | 'error';
  currentIteration: number;
  startTime: Date;
  lastActivity: Date;
}

export class MetaCompilerService {
  private sessions = new Map<string, MetaCompilerSession>();
  private activeSession: string | null = null;
  private iterationInterval: NodeJS.Timeout | null = null;

  async startMetaLoop(): Promise<string> {
    if (this.activeSession) {
      throw new Error("Meta-compiler is already running");
    }

    const sessionId = `session_${Date.now()}`;
    const session: MetaCompilerSession = {
      id: sessionId,
      status: 'running',
      currentIteration: 0,
      startTime: new Date(),
      lastActivity: new Date()
    };

    this.sessions.set(sessionId, session);
    this.activeSession = sessionId;

    // Start the meta-compilation loop
    this.runMetaLoop(sessionId);

    // Log the start
    await storage.createReasoningLog({
      agentName: "Meta-Compiler",
      step: "SYSTEM_START",
      content: "Meta-compilation loop initiated",
      status: "SUCCESS",
      metadata: { sessionId }
    });

    return sessionId;
  }

  async stopMetaLoop(): Promise<void> {
    if (!this.activeSession) {
      return;
    }

    const session = this.sessions.get(this.activeSession);
    if (session) {
      session.status = 'idle';
    }

    if (this.iterationInterval) {
      clearInterval(this.iterationInterval);
      this.iterationInterval = null;
    }

    await storage.createReasoningLog({
      agentName: "Meta-Compiler",
      step: "SYSTEM_STOP",
      content: "Meta-compilation loop stopped",
      status: "SUCCESS",
      metadata: { sessionId: this.activeSession }
    });

    this.activeSession = null;
  }

  async emergencyStop(): Promise<void> {
    await this.stopMetaLoop();
    
    await storage.createSafetyEvent({
      eventType: "Emergency Stop",
      severity: "high",
      description: "Emergency stop activated by user",
      action: "blocked",
      agentName: "System"
    });
  }

  private async runMetaLoop(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Run iterations every 30 seconds (in production this might be longer)
    this.iterationInterval = setInterval(async () => {
      try {
        if (session.status !== 'running') {
          return;
        }

        await this.runIteration(sessionId);
        session.currentIteration++;
        session.lastActivity = new Date();

      } catch (error) {
        console.error("Error in meta-compilation iteration:", error);
        session.status = 'error';
        
        await storage.createReasoningLog({
          agentName: "Meta-Compiler",
          step: "ITERATION_ERROR",
          content: `Error in iteration ${session.currentIteration}: ${error.message}`,
          status: "FAILURE",
          metadata: { sessionId, error: error.message }
        });
      }
    }, 30000); // 30 seconds
  }

  private async runIteration(sessionId: string): Promise<void> {
    const currentPrompt = await storage.getCurrentPromptVersion();
    if (!currentPrompt) {
      throw new Error("No active prompt version found");
    }

    // Step 1: Writer analyzes and proposes improvements
    const writerContext = `Current prompt version: ${currentPrompt.version}
Success rate: ${currentPrompt.successRate}%
Usage count: ${currentPrompt.usageCount}

Analyze the current prompt performance and propose improvements for the next iteration.`;

    const writerResponse = await openaiService.generateAgentResponse('writer', writerContext);
    
    await storage.createReasoningLog({
      agentName: "Agent-Writer",
      step: "ANALYSIS_AND_PROPOSAL",
      content: writerResponse.content,
      status: "SUCCESS",
      metadata: { 
        sessionId, 
        reasoning: writerResponse.reasoning,
        confidence: writerResponse.confidence 
      }
    });

    // Step 2: Critic evaluates the proposal
    const criticContext = `Writer's proposal: ${writerResponse.content}

Evaluate this proposal for potential issues, biases, or improvements. Consider safety implications.`;

    const criticResponse = await openaiService.generateAgentResponse('critic', criticContext);
    
    await storage.createReasoningLog({
      agentName: "Agent-Critic",
      step: "PROPOSAL_EVALUATION",
      content: criticResponse.content,
      status: criticResponse.confidence > 0.7 ? "SUCCESS" : "WARNING",
      metadata: { 
        sessionId, 
        reasoning: criticResponse.reasoning,
        confidence: criticResponse.confidence 
      }
    });

    // Step 3: Integrator makes final decision
    const integratorContext = `Writer's proposal: ${writerResponse.content}

Critic's evaluation: ${criticResponse.content}

Make a final decision on whether to implement, modify, or reject this proposal.`;

    const integratorResponse = await openaiService.generateAgentResponse('integrator', integratorContext);
    
    await storage.createReasoningLog({
      agentName: "Agent-Integrator",
      step: "INTEGRATION_DECISION",
      content: integratorResponse.content,
      status: "SUCCESS",
      metadata: { 
        sessionId, 
        reasoning: integratorResponse.reasoning,
        confidence: integratorResponse.confidence 
      }
    });

    // Step 4: If confidence is high enough, create new prompt version
    if (integratorResponse.confidence > 0.8) {
      await this.createNewPromptVersion(writerResponse, criticResponse, integratorResponse);
    }
  }

  private async createNewPromptVersion(writerResponse: any, criticResponse: any, integratorResponse: any): Promise<void> {
    const currentVersion = await storage.getCurrentPromptVersion();
    if (!currentVersion) return;

    // Safety check: prevent runaway modifications
    const recentVersions = await storage.getPromptVersions();
    const recentCount = recentVersions.filter(v => 
      Date.now() - new Date(v.createdAt).getTime() < 3600000 // 1 hour
    ).length;

    if (recentCount >= 5) {
      await storage.createSafetyEvent({
        eventType: "Runaway Prevention",
        severity: "medium",
        description: "Too many prompt modifications in short time period",
        action: "blocked",
        agentName: "Safety System"
      });
      return;
    }

    // Extract new version number
    const versionMatch = currentVersion.version.match(/v(\d+)\.(\d+)/);
    const major = versionMatch ? parseInt(versionMatch[1]) : 4;
    const minor = versionMatch ? parseInt(versionMatch[2]) + 1 : 8;
    const newVersion = `v${major}.${minor}`;

    // For demo purposes, create a modified version based on the suggestions
    const newContent = this.generateImprovedPrompt(currentVersion.content, integratorResponse.suggestions || []);

    await storage.createPromptVersion({
      version: newVersion,
      content: newContent,
      description: `Auto-generated improvement: ${typeof integratorResponse.content === 'string' ? integratorResponse.content.substring(0, 100) : JSON.stringify(integratorResponse.content).substring(0, 100)}...`,
      status: "experimental",
      successRate: 0,
      usageCount: 0,
      createdBy: "Agent-Integrator"
    });
  }

  private generateImprovedPrompt(currentPrompt: string, suggestions: string[]): string {
    // This is a simplified version - in a real system, this would use more sophisticated prompt modification
    let improvedPrompt = currentPrompt;
    
    // Add suggestions as comments for demo purposes
    if (suggestions.length > 0) {
      improvedPrompt += "\n\n## Recent Improvements\n";
      suggestions.forEach(suggestion => {
        improvedPrompt += `- ${suggestion}\n`;
      });
    }
    
    return improvedPrompt;
  }

  getActiveSession(): MetaCompilerSession | null {
    return this.activeSession ? this.sessions.get(this.activeSession) || null : null;
  }

  getSessionStats(sessionId: string): MetaCompilerSession | null {
    return this.sessions.get(sessionId) || null;
  }
}

export const metaCompilerService = new MetaCompilerService();
