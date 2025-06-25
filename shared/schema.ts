import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const promptVersions = pgTable("prompt_versions", {
  id: serial("id").primaryKey(),
  version: text("version").notNull(),
  content: text("content").notNull(),
  description: text("description"),
  status: text("status").notNull().default("active"), // active, experimental, deprecated
  successRate: real("success_rate").default(0),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: text("created_by").notNull(), // agent name
});

export const reasoningLogs = pgTable("reasoning_logs", {
  id: serial("id").primaryKey(),
  agentName: text("agent_name").notNull(),
  step: text("step").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull(), // SUCCESS, FAILURE, WARNING
  metadata: jsonb("metadata"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const testCases = pgTable("test_cases", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  input: text("input").notNull(),
  expectedOutput: text("expected_output"),
  actualOutput: text("actual_output"),
  status: text("status").notNull(), // passed, failed, pending
  executionTime: real("execution_time"),
  promptVersion: text("prompt_version"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const memoryStrategies = pgTable("memory_strategies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("active"), // active, experimental, deprecated
  successRate: real("success_rate").default(0),
  usageCount: integer("usage_count").default(0),
  tags: jsonb("tags"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const agentDialogue = pgTable("agent_dialogue", {
  id: serial("id").primaryKey(),
  agentName: text("agent_name").notNull(),
  message: text("message").notNull(),
  messageType: text("message_type").notNull(), // proposal, critique, integration, question
  threadId: text("thread_id").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const safetyEvents = pgTable("safety_events", {
  id: serial("id").primaryKey(),
  eventType: text("event_type").notNull(),
  severity: text("severity").notNull(), // low, medium, high, critical
  description: text("description").notNull(),
  action: text("action").notNull(), // blocked, approved, pending
  agentName: text("agent_name"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const systemStats = pgTable("system_stats", {
  id: serial("id").primaryKey(),
  activeAgents: integer("active_agents").default(0),
  totalPromptVersions: integer("total_prompt_versions").default(0),
  totalTestCases: integer("total_test_cases").default(0),
  memoryUsage: real("memory_usage").default(0),
  uptime: integer("uptime").default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertPromptVersionSchema = createInsertSchema(promptVersions).omit({
  id: true,
  createdAt: true,
});

export const insertReasoningLogSchema = createInsertSchema(reasoningLogs).omit({
  id: true,
  timestamp: true,
});

export const insertTestCaseSchema = createInsertSchema(testCases).omit({
  id: true,
  createdAt: true,
});

export const insertMemoryStrategySchema = createInsertSchema(memoryStrategies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAgentDialogueSchema = createInsertSchema(agentDialogue).omit({
  id: true,
  timestamp: true,
});

export const insertSafetyEventSchema = createInsertSchema(safetyEvents).omit({
  id: true,
  timestamp: true,
});

export const insertSystemStatsSchema = createInsertSchema(systemStats).omit({
  id: true,
  updatedAt: true,
});

// Types
export type PromptVersion = typeof promptVersions.$inferSelect;
export type InsertPromptVersion = z.infer<typeof insertPromptVersionSchema>;

export type ReasoningLog = typeof reasoningLogs.$inferSelect;
export type InsertReasoningLog = z.infer<typeof insertReasoningLogSchema>;

export type TestCase = typeof testCases.$inferSelect;
export type InsertTestCase = z.infer<typeof insertTestCaseSchema>;

export type MemoryStrategy = typeof memoryStrategies.$inferSelect;
export type InsertMemoryStrategy = z.infer<typeof insertMemoryStrategySchema>;

export type AgentDialogue = typeof agentDialogue.$inferSelect;
export type InsertAgentDialogue = z.infer<typeof insertAgentDialogueSchema>;

export type SafetyEvent = typeof safetyEvents.$inferSelect;
export type InsertSafetyEvent = z.infer<typeof insertSafetyEventSchema>;

export type SystemStats = typeof systemStats.$inferSelect;
export type InsertSystemStats = z.infer<typeof insertSystemStatsSchema>;
