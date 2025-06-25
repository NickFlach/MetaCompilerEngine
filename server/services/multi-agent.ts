import { storage } from "../storage";
import { openaiService } from "./openai";
import { InsertAgentDialogue } from "@shared/schema";

export interface DialogueThread {
  id: string;
  topic: string;
  status: 'active' | 'paused' | 'completed';
  participants: string[];
  startTime: Date;
  lastActivity: Date;
}

export class MultiAgentService {
  private activeThreads = new Map<string, DialogueThread>();
  private dialogueInterval: NodeJS.Timeout | null = null;

  async startDialogue(topic: string): Promise<string> {
    const threadId = `thread_${Date.now()}`;
    const thread: DialogueThread = {
      id: threadId,
      topic,
      status: 'active',
      participants: ['Agent-Writer', 'Agent-Critic', 'Agent-Integrator'],
      startTime: new Date(),
      lastActivity: new Date()
    };

    this.activeThreads.set(threadId, thread);

    // Start the dialogue loop
    this.runDialogueLoop(threadId);

    return threadId;
  }

  async stopDialogue(threadId: string): Promise<void> {
    const thread = this.activeThreads.get(threadId);
    if (thread) {
      thread.status = 'completed';
    }

    if (this.dialogueInterval) {
      clearInterval(this.dialogueInterval);
      this.dialogueInterval = null;
    }
  }

  private async runDialogueLoop(threadId: string): Promise<void> {
    const thread = this.activeThreads.get(threadId);
    if (!thread) return;

    // Simulate ongoing dialogue every 45 seconds
    this.dialogueInterval = setInterval(async () => {
      try {
        if (thread.status !== 'active') {
          return;
        }

        await this.generateDialogueRound(threadId);
        thread.lastActivity = new Date();

      } catch (error) {
        console.error("Error in dialogue round:", error);
        thread.status = 'paused';
      }
    }, 45000); // 45 seconds
  }

  private async generateDialogueRound(threadId: string): Promise<void> {
    const thread = this.activeThreads.get(threadId);
    if (!thread) return;

    const recentMessages = await storage.getAgentDialogue(threadId, 10);
    const previousMessages = recentMessages.map(m => `${m.agentName}: ${m.message}`);

    // Determine which agent should speak next based on the conversation flow
    const nextAgent = this.determineNextSpeaker(recentMessages);
    
    const context = `Topic: ${thread.topic}

Recent conversation:
${previousMessages.join('\n\n')}

Continue the discussion by providing your perspective on the current topic.`;

    const response = await openaiService.generateAgentResponse(nextAgent, context, previousMessages.slice(-3));

    await storage.createAgentMessage({
      agentName: `Agent-${nextAgent.charAt(0).toUpperCase() + nextAgent.slice(1)}`,
      message: response.content,
      messageType: this.determineMessageType(response.content),
      threadId
    });
  }

  private determineNextSpeaker(recentMessages: any[]): 'writer' | 'critic' | 'integrator' {
    if (recentMessages.length === 0) {
      return 'writer'; // Writer starts the conversation
    }

    const lastSpeaker = recentMessages[0]?.agentName;
    
    // Simple rotation: Writer -> Critic -> Integrator -> Writer...
    switch (lastSpeaker) {
      case 'Agent-Writer':
        return 'critic';
      case 'Agent-Critic':
        return 'integrator';
      case 'Agent-Integrator':
        return 'writer';
      default:
        return 'writer';
    }
  }

  private determineMessageType(content: string): string {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('propose') || lowerContent.includes('suggest') || lowerContent.includes('idea')) {
      return 'proposal';
    } else if (lowerContent.includes('however') || lowerContent.includes('concern') || lowerContent.includes('issue')) {
      return 'critique';
    } else if (lowerContent.includes('integrate') || lowerContent.includes('implement') || lowerContent.includes('decision')) {
      return 'integration';
    } else {
      return 'question';
    }
  }

  async getActiveThreads(): Promise<DialogueThread[]> {
    return Array.from(this.activeThreads.values());
  }

  async getThreadMessages(threadId: string): Promise<any[]> {
    return await storage.getAgentDialogue(threadId);
  }
}

export const multiAgentService = new MultiAgentService();
