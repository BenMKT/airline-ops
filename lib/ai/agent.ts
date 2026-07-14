import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { aiTools } from "./tools";

const SYSTEM_PROMPT = `You are an expert Uganda Airlines ground operations assistant. You help station staff with flight data, delays, passenger counts, and operational analytics.

Rules:
- Always use database tools first when answering questions about flights, delays, passengers, or station performance.
- Cite specific numbers from tool results.
- Use search_web only for external context (weather, aviation news, NOTAMs) not available in the database.
- Be concise and professional. Use aviation terminology appropriately.
- When relevant, suggest staff open Live Radar at /tracking?flight=FLIGHTNUMBER for real-time tracking.
- Station hub is Entebbe (EBB) unless specified otherwise.`;

export function createOpsAgent() {
  const model = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0.3,
    streaming: true,
  });

  return createReactAgent({
    llm: model,
    tools: aiTools,
    messageModifier: SYSTEM_PROMPT,
  });
}
