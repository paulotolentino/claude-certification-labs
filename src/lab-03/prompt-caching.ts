import { readFileSync } from "node:fs";
import client from "../claude-initializer.ts";
import type { MessageParam } from "@anthropic-ai/sdk/resources/messages/messages";

const systemPrompt = readFileSync(
  new URL("./system-prompt.md", import.meta.url),
  "utf-8",
);

const model = process.env.CLAUDE_MODEL!;

const ask = async (
  conversationHistory: MessageParam[],
  additionalSystemPrompt: string = "",
) => {
  const start = performance.now();
  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    cache_control: {
      type: "ephemeral",
    },
    system: [
      {
        type: "text",
        text: systemPrompt + additionalSystemPrompt,
      },
    ],
    messages: conversationHistory,
  });
  console.log("Latencia:", performance.now() - start);

  console.log({
    inputTokens: response.usage.input_tokens,
    cacheCreationTokens: response.usage.cache_creation_input_tokens,
    cacheReadTokens: response.usage.cache_read_input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return response;
};

const promptCaching = async () => {
  const conversationHistory: MessageParam[] = [];
  conversationHistory.push({
    role: "user",
    content: "What is dependency injection?",
  });
  const response1 = await ask(conversationHistory, "Technology is amazing");
  conversationHistory.push({ role: "assistant", content: response1.content });
  conversationHistory.push({
    role: "user",
    content: "Show me a simple example in TypeScript.",
  });
  const response2 = await ask(conversationHistory, "Technology is amazing");
  conversationHistory.push({ role: "assistant", content: response2.content });
  conversationHistory.push({
    role: "user",
    content: "How would this example work in NestJS?",
  });
  const response3 = await ask(conversationHistory, "Technology is amazing");
  conversationHistory.push({ role: "assistant", content: response3.content });
};

export default promptCaching;
