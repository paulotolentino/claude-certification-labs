import client from "../claude-initializer.ts";

const streamingOutput = async () => {
  const model = process.env.CLAUDE_MODEL!;
  const systemPrompt = `You are a senior software architect. Provide technically accurate answers.`;
  const userMessage = `Explain five advantages of event-driven architecture, with practical examples.`;

  const chunks = await client.messages.create({
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    model: model,
    stream: true,
  });

  const response = [];
  let stopReason = null;
  let textDeltas = 0;
  let streamCompleted = false;
  for await (const chunk of chunks) {
    console.log("Event received:", chunk.type);
    const text =
      chunk.type === "content_block_delta" && chunk.delta.type === "text_delta"
        ? chunk.delta.text
        : "";
    if (text) {
      textDeltas++;
      response.push(text);
      process.stdout.write(text);
      if (textDeltas === 20) {
        console.log("\nReceived 20 text deltas.");
        break;
      }
    }
    if (chunk.type === "message_delta") {
      stopReason = chunk.delta.stop_reason;
      console.log(`\nStopped due to ${stopReason}.`);
    }
    if (chunk.type === "message_stop") {
      streamCompleted = true;
      console.log("\nMessage completed.");
    }
    if (chunk.type === "message_delta") {
      const inputTokens = chunk.usage.input_tokens || 0;
      const outputTokens = chunk.usage.output_tokens || 0;
      const totalTokens = inputTokens + outputTokens;
      console.log(
        `Usage: 1. Input tokens = ${inputTokens}, Output tokens = ${outputTokens}, Total tokens = ${totalTokens}`,
      );
    }
  }
  console.log("Final response length:", response.join("").length);
  console.log("Total text deltas received:", textDeltas);
};

export default streamingOutput;
