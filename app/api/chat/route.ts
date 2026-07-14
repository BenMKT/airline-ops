import { getSession } from "@/lib/auth/session";
import { HumanMessage } from "@langchain/core/messages";
import { createOpsAgent } from "@/lib/ai/agent";

const rateLimit = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(userId);
  if (!entry || now > entry.resetAt) {
    rateLimit.set(userId, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count++;
  return true;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return new Response(
      JSON.stringify({ error: "OPENAI_API_KEY not configured" }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  if (!checkRateLimit(session.user.id)) {
    return new Response("Rate limit exceeded", { status: 429 });
  }

  const { message } = await request.json();
  if (!message?.trim()) {
    return new Response("Message required", { status: 400 });
  }

  const agent = createOpsAgent();
  const stream = await agent.stream(
    { messages: [new HumanMessage(message)] },
    { streamMode: "messages" }
  );

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const [messageChunk] = chunk;
          if (messageChunk?.content && typeof messageChunk.content === "string") {
            controller.enqueue(encoder.encode(messageChunk.content));
          }
        }
      } catch (error) {
        console.error("Chat stream error:", error);
        controller.enqueue(encoder.encode("\n\n[Error processing request]"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
