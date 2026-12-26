import type { MessageParam } from "@anthropic-ai/sdk/resources/messages/messages";
import client from "../claude-initializer.ts";

const conversationHistory = async () => {
  const conversationHistory: MessageParam[] = [];
  const model = process.env.CLAUDE_MODEL!;
  const userMessage1 = `My name is Paulo. My favorite programming language is TypeScript. Acknowledge this information briefly.`;

  const message1Response = await client.messages.create({
    max_tokens: 512,
    messages: [{ role: "user", content: userMessage1 }],
    model: model,
  });
  conversationHistory.push({ role: "user", content: userMessage1 });
  conversationHistory.push({
    role: "assistant",
    content: message1Response.content,
  });

  const userMessage2 = `What is my name and my favorite programming language?`;

  const message2Response = await client.messages.create({
    max_tokens: 512,
    messages: [...conversationHistory, { role: "user", content: userMessage2 }],
    model: model,
  });
  conversationHistory.push({ role: "user", content: userMessage2 });
  conversationHistory.push({
    role: "assistant",
    content: message2Response.content,
  });
  console.dir(conversationHistory, { depth: 3 });

  console.dir(message2Response, { depth: 3 });
};
export default conversationHistory;
