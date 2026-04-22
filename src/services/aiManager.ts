import { GoogleGenAI } from '@google/genai';
import { PROMPTS } from '../lib/prompts';

const ai = new GoogleGenAI({ apiKey: (import.meta as any).env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY }); // Fallback for various env var loading strategies

export type AgentRole = 'sales' | 'operations' | 'finance' | 'marketing';

export interface CustomerContext {
  name: string;
  history: string;
  preferences: string;
}

export interface ProcessingStep {
  id: string;
  type: 'manager' | 'memory' | 'agent' | 'polish';
  agent?: AgentRole;
  content: string;
  timestamp: Date;
  status: 'pending' | 'completed' | 'error';
}

export type ProcessingCallback = (step: ProcessingStep) => void;

interface ManagerResponse {
  agent: AgentRole;
  reason: string;
}

export class BusinessManagerAI {
  private formatContext(context: CustomerContext): string {
    return `Customer Name: ${context.name}
Past Orders: ${context.history || 'None'}
Preferences: ${context.preferences || 'None'}`;
  }

  private async callGemini(prompt: string, expectJson: boolean = false): Promise<string> {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: expectJson ? "application/json" : "text/plain",
        temperature: 0.7,
      }
    });

    if (!response.text) throw new Error("Empty response from AI");
    return response.text;
  }

  async processMessage(
    message: string,
    context: CustomerContext,
    onProgress: ProcessingCallback
  ): Promise<string> {
    
    // Step 1: Memory (Mocked logic for now, could be improved)
    onProgress({
      id: 'step-memory',
      type: 'memory',
      content: `Retrieving context for ${context.name}...
Past Orders: ${context.history}
Preferences: ${context.preferences}`,
      timestamp: new Date(),
      status: 'completed'
    });

    // Step 2: Manager Routing
    onProgress({
      id: 'step-manager',
      type: 'manager',
      content: 'Thinking: Analyzing message to route to the correct agent...',
      timestamp: new Date(),
      status: 'pending'
    });

    const managerPrompt = PROMPTS.MANAGER_ROUTING.replace('{message}', message);
    let managerDecision: ManagerResponse;
    try {
      const routingResult = await this.callGemini(managerPrompt, true);
      managerDecision = JSON.parse(routingResult) as ManagerResponse;
      
      onProgress({
        id: 'step-manager',
        type: 'manager',
        content: `Routed to: ${managerDecision.agent.toUpperCase()}
Reason: ${managerDecision.reason}`,
        timestamp: new Date(),
        status: 'completed'
      });
    } catch (e) {
       console.error("Routing failed:", e);
       managerDecision = { agent: 'sales', reason: "Fallback due to parse error" };
       onProgress({
        id: 'step-manager',
        type: 'manager',
        content: 'Fallback to SALES due to parsing error.',
        timestamp: new Date(),
        status: 'error'
      });
    }

    // Step 3: Agent Execution
    onProgress({
      id: 'step-agent',
      type: 'agent',
      agent: managerDecision.agent,
      content: `${managerDecision.agent.toUpperCase()} agent is processing the request...`,
      timestamp: new Date(),
      status: 'pending'
    });

    let agentPromptTemplate = PROMPTS.SALES_AGENT;
    if (managerDecision.agent === 'operations') agentPromptTemplate = PROMPTS.OPERATIONS_AGENT;
    if (managerDecision.agent === 'finance') agentPromptTemplate = PROMPTS.FINANCE_AGENT;
    if (managerDecision.agent === 'marketing') agentPromptTemplate = PROMPTS.MARKETING_AGENT;

    const agentPrompt = agentPromptTemplate
      .replace('{customerContext}', this.formatContext(context))
      .replace('{message}', message);

    let agentResponseText = "";
    try {
      agentResponseText = await this.callGemini(agentPrompt);
      onProgress({
        id: 'step-agent',
        type: 'agent',
        agent: managerDecision.agent,
        content: agentResponseText,
        timestamp: new Date(),
        status: 'completed'
      });
    } catch (e) {
      console.error("Agent error:", e);
      agentResponseText = "Sorry, I am facing some issues. Please try again.";
       onProgress({
        id: 'step-agent',
        type: 'agent',
        agent: managerDecision.agent,
        content: "Error running agent.",
        timestamp: new Date(),
        status: 'error'
      });
    }

    // Step 4: WhatsApp Polish
    onProgress({
      id: 'step-polish',
      type: 'polish',
      content: 'Refining message for WhatsApp...',
      timestamp: new Date(),
      status: 'pending'
    });

    let polishedResponse = "";
    try {
      const polishPrompt = PROMPTS.WHATSAPP_AUTO_REPLY.replace('{agent_response}', agentResponseText);
      polishedResponse = await this.callGemini(polishPrompt);
      
      onProgress({
        id: 'step-polish',
        type: 'polish',
        content: polishedResponse,
        timestamp: new Date(),
        status: 'completed'
      });
    } catch (e) {
      polishedResponse = agentResponseText; // Fallback
      onProgress({
        id: 'step-polish',
        type: 'polish',
        content: "Failed to polish.",
        timestamp: new Date(),
        status: 'error'
      });
    }

    return polishedResponse;
  }
}
