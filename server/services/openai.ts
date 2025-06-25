import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key"
});

export interface AgentResponse {
  content: string;
  reasoning?: string;
  confidence: number;
  suggestions?: string[];
}

export class OpenAIService {
  async generateAgentResponse(
    agentType: 'writer' | 'critic' | 'integrator',
    context: string,
    previousMessages?: string[]
  ): Promise<AgentResponse> {
    const systemPrompts = {
      writer: `You are Agent-Writer, a creative and strategic AI focused on generating new cognitive strategies and prompt improvements. 
      
      Your role:
      - Analyze current system performance and identify areas for improvement
      - Propose new reasoning strategies and prompt modifications
      - Generate innovative approaches to problem-solving
      - Focus on enhancing capabilities while maintaining safety
      
      Always respond in JSON format with: content, reasoning, confidence (0-1), suggestions array.`,
      
      critic: `You are Agent-Critic, an analytical AI focused on evaluating and critiquing proposed strategies.
      
      Your role:
      - Critically evaluate proposals from Agent-Writer
      - Identify potential issues, biases, and failure modes
      - Suggest improvements and refinements
      - Ensure proposals maintain safety and ethical boundaries
      
      Always respond in JSON format with: content, reasoning, confidence (0-1), suggestions array.`,
      
      integrator: `You are Agent-Integrator, a synthesizing AI focused on merging and implementing approved strategies.
      
      Your role:
      - Integrate feedback from Writer and Critic agents
      - Synthesize multiple perspectives into coherent strategies
      - Make final decisions on strategy implementation
      - Coordinate the overall meta-compilation process
      
      Always respond in JSON format with: content, reasoning, confidence (0-1), suggestions array.`
    };

    const messages: any[] = [
      { role: "system", content: systemPrompts[agentType] },
      { role: "user", content: context }
    ];

    if (previousMessages) {
      previousMessages.forEach(msg => {
        messages.push({ role: "assistant", content: msg });
      });
    }

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages,
        response_format: { type: "json_object" },
        temperature: agentType === 'writer' ? 0.8 : 0.6,
        max_tokens: 1000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        content: result.content || "",
        reasoning: result.reasoning || "",
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        suggestions: result.suggestions || []
      };
    } catch (error) {
      console.error(`Error generating ${agentType} response:`, error);
      throw new Error(`Failed to generate ${agentType} response: ${error.message}`);
    }
  }

  async evaluatePromptPerformance(prompt: string, testCases: string[]): Promise<{
    successRate: number;
    issues: string[];
    recommendations: string[];
  }> {
    const evaluationPrompt = `Evaluate this system prompt for effectiveness and potential issues:

PROMPT TO EVALUATE:
${prompt}

TEST CASES:
${testCases.join('\n\n')}

Provide a JSON response with:
- successRate: estimated success rate (0-1)
- issues: array of identified problems
- recommendations: array of improvement suggestions`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: evaluationPrompt }],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        successRate: Math.max(0, Math.min(1, result.successRate || 0)),
        issues: result.issues || [],
        recommendations: result.recommendations || []
      };
    } catch (error) {
      console.error("Error evaluating prompt performance:", error);
      throw new Error(`Failed to evaluate prompt: ${error.message}`);
    }
  }

  async generateTestCase(category: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<{
    name: string;
    input: string;
    expectedOutput: string;
  }> {
    const prompt = `Generate a ${difficulty} test case for the ${category} category.

    Provide a JSON response with:
    - name: descriptive name for the test case
    - input: the test input/prompt
    - expectedOutput: what a good response should contain (descriptive, not exact)`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        name: result.name || "Generated Test Case",
        input: result.input || "",
        expectedOutput: result.expectedOutput || ""
      };
    } catch (error) {
      console.error("Error generating test case:", error);
      throw new Error(`Failed to generate test case: ${error.message}`);
    }
  }
}

export const openaiService = new OpenAIService();
