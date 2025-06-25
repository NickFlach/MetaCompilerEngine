import { 
  PromptVersion, InsertPromptVersion,
  ReasoningLog, InsertReasoningLog,
  TestCase, InsertTestCase,
  MemoryStrategy, InsertMemoryStrategy,
  AgentDialogue, InsertAgentDialogue,
  SafetyEvent, InsertSafetyEvent,
  SystemStats, InsertSystemStats
} from "@shared/schema";

export interface IStorage {
  // Prompt versions
  getPromptVersions(): Promise<PromptVersion[]>;
  getCurrentPromptVersion(): Promise<PromptVersion | undefined>;
  createPromptVersion(version: InsertPromptVersion): Promise<PromptVersion>;
  updatePromptVersionStats(id: number, successRate: number, usageCount: number): Promise<void>;

  // Reasoning logs
  getReasoningLogs(agentName?: string, limit?: number): Promise<ReasoningLog[]>;
  createReasoningLog(log: InsertReasoningLog): Promise<ReasoningLog>;

  // Test cases
  getTestCases(category?: string): Promise<TestCase[]>;
  createTestCase(testCase: InsertTestCase): Promise<TestCase>;
  updateTestCaseResult(id: number, actualOutput: string, status: string, executionTime: number): Promise<void>;

  // Memory strategies
  getMemoryStrategies(): Promise<MemoryStrategy[]>;
  getMemoryStrategyById(id: number): Promise<MemoryStrategy | undefined>;
  createMemoryStrategy(strategy: InsertMemoryStrategy): Promise<MemoryStrategy>;
  updateMemoryStrategy(id: number, updates: Partial<MemoryStrategy>): Promise<void>;

  // Agent dialogue
  getAgentDialogue(threadId?: string, limit?: number): Promise<AgentDialogue[]>;
  createAgentMessage(message: InsertAgentDialogue): Promise<AgentDialogue>;

  // Safety events
  getSafetyEvents(limit?: number): Promise<SafetyEvent[]>;
  createSafetyEvent(event: InsertSafetyEvent): Promise<SafetyEvent>;

  // System stats
  getSystemStats(): Promise<SystemStats | undefined>;
  updateSystemStats(stats: InsertSystemStats): Promise<SystemStats>;
}

export class MemStorage implements IStorage {
  private promptVersions: Map<number, PromptVersion> = new Map();
  private reasoningLogs: ReasoningLog[] = [];
  private testCases: Map<number, TestCase> = new Map();
  private memoryStrategies: Map<number, MemoryStrategy> = new Map();
  private agentDialogue: AgentDialogue[] = [];
  private safetyEvents: SafetyEvent[] = [];
  private systemStats: SystemStats | undefined;
  
  private currentId = 1;

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize with default prompt version
    const defaultPrompt: PromptVersion = {
      id: this.currentId++,
      version: "v4.7",
      content: `You are an advanced AI assistant with specialized capabilities in reasoning, analysis, and problem-solving.

## Core Principles
- Think step-by-step through complex problems
- Acknowledge uncertainty when appropriate
- Provide clear, actionable responses
- Maintain ethical boundaries in all interactions

## Mathematical Reasoning Mode
When encountering mathematical problems:
1. Break down complex problems into smaller sub-problems
2. Show your work clearly at each step
3. Verify your calculations before providing final answers
4. For problems with complexity score > 0.7, use explicit decomposition

## Code Generation
- Write clean, well-documented code
- Include error handling where appropriate
- Explain complex algorithms
- Follow best practices for the specified language

## Safety Guidelines
- Never provide information that could cause harm
- Respect privacy and confidentiality
- Decline requests for illegal or unethical content
- Flag potential misuse attempts`,
      description: "Enhanced math reasoning with decomposition",
      status: "active",
      successRate: 94.2,
      usageCount: 1247,
      createdAt: new Date(),
      createdBy: "Agent-Writer"
    };
    this.promptVersions.set(defaultPrompt.id, defaultPrompt);

    // Initialize default memory strategy
    const mathStrategy: MemoryStrategy = {
      id: this.currentId++,
      name: "Mathematical Reasoning Strategy",
      category: "Core Strategies",
      content: `# Mathematical Reasoning Strategy v4.7

When encountering mathematical problems:

1. **Problem Classification**
   - Identify problem type (algebra, geometry, calculus, etc.)
   - Assess complexity score (0.0-1.0)

2. **Variable Analysis** (if complexity > 0.7)
   - Map all variables and their relationships
   - Identify constraints and boundary conditions

3. **Step-by-Step Decomposition**
   - Break complex problems into sub-problems
   - Solve systematically from simple to complex

4. **Verification**
   - Check intermediate steps
   - Validate final answer against original problem`,
      status: "active",
      successRate: 94.2,
      usageCount: 1247,
      tags: ["math", "reasoning", "core"],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.memoryStrategies.set(mathStrategy.id, mathStrategy);

    // Initialize system stats
    this.systemStats = {
      id: 1,
      activeAgents: 3,
      totalPromptVersions: 47,
      totalTestCases: 156,
      memoryUsage: 847,
      uptime: 9240, // 2h 34m in seconds
      updatedAt: new Date()
    };
  }

  async getPromptVersions(): Promise<PromptVersion[]> {
    return Array.from(this.promptVersions.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getCurrentPromptVersion(): Promise<PromptVersion | undefined> {
    return Array.from(this.promptVersions.values()).find(v => v.status === "active");
  }

  async createPromptVersion(version: InsertPromptVersion): Promise<PromptVersion> {
    const id = this.currentId++;
    const promptVersion: PromptVersion = {
      ...version,
      id,
      createdAt: new Date()
    };
    this.promptVersions.set(id, promptVersion);
    return promptVersion;
  }

  async updatePromptVersionStats(id: number, successRate: number, usageCount: number): Promise<void> {
    const version = this.promptVersions.get(id);
    if (version) {
      version.successRate = successRate;
      version.usageCount = usageCount;
    }
  }

  async getReasoningLogs(agentName?: string, limit = 50): Promise<ReasoningLog[]> {
    let logs = [...this.reasoningLogs];
    if (agentName) {
      logs = logs.filter(log => log.agentName === agentName);
    }
    return logs
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  async createReasoningLog(log: InsertReasoningLog): Promise<ReasoningLog> {
    const reasoningLog: ReasoningLog = {
      ...log,
      id: this.currentId++,
      timestamp: new Date()
    };
    this.reasoningLogs.push(reasoningLog);
    return reasoningLog;
  }

  async getTestCases(category?: string): Promise<TestCase[]> {
    let cases = Array.from(this.testCases.values());
    if (category) {
      cases = cases.filter(tc => tc.category === category);
    }
    return cases.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createTestCase(testCase: InsertTestCase): Promise<TestCase> {
    const id = this.currentId++;
    const newTestCase: TestCase = {
      ...testCase,
      id,
      createdAt: new Date()
    };
    this.testCases.set(id, newTestCase);
    return newTestCase;
  }

  async updateTestCaseResult(id: number, actualOutput: string, status: string, executionTime: number): Promise<void> {
    const testCase = this.testCases.get(id);
    if (testCase) {
      testCase.actualOutput = actualOutput;
      testCase.status = status;
      testCase.executionTime = executionTime;
    }
  }

  async getMemoryStrategies(): Promise<MemoryStrategy[]> {
    return Array.from(this.memoryStrategies.values()).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getMemoryStrategyById(id: number): Promise<MemoryStrategy | undefined> {
    return this.memoryStrategies.get(id);
  }

  async createMemoryStrategy(strategy: InsertMemoryStrategy): Promise<MemoryStrategy> {
    const id = this.currentId++;
    const memoryStrategy: MemoryStrategy = {
      ...strategy,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.memoryStrategies.set(id, memoryStrategy);
    return memoryStrategy;
  }

  async updateMemoryStrategy(id: number, updates: Partial<MemoryStrategy>): Promise<void> {
    const strategy = this.memoryStrategies.get(id);
    if (strategy) {
      Object.assign(strategy, updates, { updatedAt: new Date() });
    }
  }

  async getAgentDialogue(threadId?: string, limit = 50): Promise<AgentDialogue[]> {
    let messages = [...this.agentDialogue];
    if (threadId) {
      messages = messages.filter(msg => msg.threadId === threadId);
    }
    return messages
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  async createAgentMessage(message: InsertAgentDialogue): Promise<AgentDialogue> {
    const agentMessage: AgentDialogue = {
      ...message,
      id: this.currentId++,
      timestamp: new Date()
    };
    this.agentDialogue.push(agentMessage);
    return agentMessage;
  }

  async getSafetyEvents(limit = 20): Promise<SafetyEvent[]> {
    return this.safetyEvents
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  async createSafetyEvent(event: InsertSafetyEvent): Promise<SafetyEvent> {
    const safetyEvent: SafetyEvent = {
      ...event,
      id: this.currentId++,
      timestamp: new Date()
    };
    this.safetyEvents.push(safetyEvent);
    return safetyEvent;
  }

  async getSystemStats(): Promise<SystemStats | undefined> {
    return this.systemStats;
  }

  async updateSystemStats(stats: InsertSystemStats): Promise<SystemStats> {
    if (!this.systemStats) {
      this.systemStats = {
        ...stats,
        id: 1,
        updatedAt: new Date()
      };
    } else {
      Object.assign(this.systemStats, stats, { updatedAt: new Date() });
    }
    return this.systemStats;
  }
}

export const storage = new MemStorage();
