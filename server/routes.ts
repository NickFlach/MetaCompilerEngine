import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { metaCompilerService } from "./services/meta-compiler";
import { multiAgentService } from "./services/multi-agent";
import { openaiService } from "./services/openai";
import { webSocketService } from "./services/websocket";
import { 
  insertPromptVersionSchema, 
  insertTestCaseSchema, 
  insertMemoryStrategySchema,
  insertSafetyEventSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Initialize WebSocket service
  webSocketService.initialize(httpServer);

  // System stats
  app.get("/api/system/stats", async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Meta-compiler controls
  app.post("/api/meta-compiler/start", async (req, res) => {
    try {
      const sessionId = await metaCompilerService.startMetaLoop();
      res.json({ sessionId, status: "started" });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/meta-compiler/stop", async (req, res) => {
    try {
      await metaCompilerService.stopMetaLoop();
      res.json({ status: "stopped" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/meta-compiler/emergency-stop", async (req, res) => {
    try {
      await metaCompilerService.emergencyStop();
      res.json({ status: "emergency_stopped" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/meta-compiler/status", async (req, res) => {
    try {
      const session = metaCompilerService.getActiveSession();
      res.json({ session });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Prompt versions
  app.get("/api/prompts", async (req, res) => {
    try {
      const prompts = await storage.getPromptVersions();
      res.json(prompts);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/prompts/current", async (req, res) => {
    try {
      const currentPrompt = await storage.getCurrentPromptVersion();
      res.json(currentPrompt);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/prompts", async (req, res) => {
    try {
      const data = insertPromptVersionSchema.parse(req.body);
      const prompt = await storage.createPromptVersion(data);
      res.status(201).json(prompt);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/prompts/:id/evaluate", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { testCases } = req.body;
      
      const prompts = await storage.getPromptVersions();
      const prompt = prompts.find(p => p.id === id);
      
      if (!prompt) {
        return res.status(404).json({ error: "Prompt not found" });
      }

      const evaluation = await openaiService.evaluatePromptPerformance(prompt.content, testCases);
      
      // Update prompt stats
      await storage.updatePromptVersionStats(id, evaluation.successRate * 100, prompt.usageCount + 1);
      
      res.json(evaluation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Reasoning logs
  app.get("/api/reasoning-logs", async (req, res) => {
    try {
      const agentName = req.query.agent as string;
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getReasoningLogs(agentName, limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Test cases
  app.get("/api/test-cases", async (req, res) => {
    try {
      const category = req.query.category as string;
      const testCases = await storage.getTestCases(category);
      res.json(testCases);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/test-cases", async (req, res) => {
    try {
      const data = insertTestCaseSchema.parse(req.body);
      const testCase = await storage.createTestCase(data);
      res.status(201).json(testCase);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/test-cases/generate", async (req, res) => {
    try {
      const { category, difficulty } = req.body;
      const testCase = await openaiService.generateTestCase(category, difficulty);
      
      const newTestCase = await storage.createTestCase({
        ...testCase,
        category,
        status: "pending"
      });
      
      res.status(201).json(newTestCase);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/test-cases/:id/run", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const testCases = await storage.getTestCases();
      const testCase = testCases.find(tc => tc.id === id);
      
      if (!testCase) {
        return res.status(404).json({ error: "Test case not found" });
      }

      const currentPrompt = await storage.getCurrentPromptVersion();
      if (!currentPrompt) {
        return res.status(400).json({ error: "No active prompt version" });
      }

      // Simulate test execution (in real implementation, this would run the actual test)
      const startTime = Date.now();
      const success = Math.random() > 0.2; // 80% success rate simulation
      const executionTime = (Date.now() - startTime) / 1000;
      
      await storage.updateTestCaseResult(
        id, 
        success ? "Test passed successfully" : "Test failed - output mismatch",
        success ? "passed" : "failed",
        executionTime
      );

      res.json({ 
        status: success ? "passed" : "failed",
        executionTime,
        output: success ? "Test passed successfully" : "Test failed - output mismatch"
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Memory strategies
  app.get("/api/memory/strategies", async (req, res) => {
    try {
      const strategies = await storage.getMemoryStrategies();
      res.json(strategies);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/memory/strategies/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const strategy = await storage.getMemoryStrategyById(id);
      if (!strategy) {
        return res.status(404).json({ error: "Strategy not found" });
      }
      res.json(strategy);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/memory/strategies", async (req, res) => {
    try {
      const data = insertMemoryStrategySchema.parse(req.body);
      const strategy = await storage.createMemoryStrategy(data);
      res.status(201).json(strategy);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  // Multi-agent dialogue
  app.get("/api/dialogue", async (req, res) => {
    try {
      const threadId = req.query.threadId as string;
      const limit = parseInt(req.query.limit as string) || 50;
      const messages = await storage.getAgentDialogue(threadId, limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/dialogue/start", async (req, res) => {
    try {
      const { topic } = req.body;
      const threadId = await multiAgentService.startDialogue(topic || "System improvement discussion");
      res.json({ threadId, status: "started" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/dialogue/:threadId/stop", async (req, res) => {
    try {
      const threadId = req.params.threadId;
      await multiAgentService.stopDialogue(threadId);
      res.json({ status: "stopped" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Safety events
  app.get("/api/safety/events", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const events = await storage.getSafetyEvents(limit);
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/safety/events", async (req, res) => {
    try {
      const data = insertSafetyEventSchema.parse(req.body);
      const event = await storage.createSafetyEvent(data);
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  return httpServer;
}
