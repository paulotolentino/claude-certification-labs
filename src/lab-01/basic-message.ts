import client from "../claude-initializer.ts";

const basicMessage = async () => {
  const model = process.env.CLAUDE_MODEL!;
  const systemPrompt = `You are a senior software architect. Provide concise and technically accurate answers.`;
  const userMessage = `Explain the difference between synchronous and asynchronous processing in three sentences.`;

  const message = await client.messages.create({
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    model: model,
  });
  console.dir(message);
};
export default basicMessage;
