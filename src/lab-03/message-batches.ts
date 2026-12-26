import client from "../claude-initializer.ts";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const model = process.env.CLAUDE_MODEL!;
const TicketClassificationSchema = z.object({
  category: z.enum(["billing", "technical", "account", "other"]),
});

const tickets = [
  { id: "TKT-001", text: "I was charged twice." },
  { id: "TKT-002", text: "I cannot reset my password." },
  { id: "TKT-003", text: "The application crashes on startup." },
  { id: "TKT-004", text: "How can I change my email?" },
  { id: "TKT-005", text: "I would like to cancel my subscription." },
];

const delay = async (s: number) =>
  new Promise((resolve) => setTimeout(resolve, s * 1000));

const messageBatches = async () => {
  const systemPrompt = `You are a ticket classification assistant. Classify the user's message into a structured format according to schema.`;

  const batch = await client.messages.batches.create({
    requests: tickets.map((ticket) => ({
      custom_id: ticket.id,
      params: {
        model: model,
        max_tokens: 64,
        system: systemPrompt,
        messages: [{ role: "user", content: ticket.text }],
        output_config: { format: zodOutputFormat(TicketClassificationSchema) },
      },
    })),
  });

  const batchId = batch.id;

  const seconds = 1;

  while (true) {
    const retrieve = await client.messages.batches.retrieve(batchId);
    if (retrieve.processing_status === "ended") break;
    await delay(seconds);
  }

  const usage = {
    input_tokens: 0,
    output_tokens: 0,
  };
  for await (const result of await client.messages.batches.results(batchId)) {
    switch (result.result.type) {
      case "succeeded":
        usage.input_tokens += result.result.message.usage.input_tokens;
        usage.output_tokens += result.result.message.usage.output_tokens;
        const originalTicket = tickets.find(
          (ticket) => ticket.id === result.custom_id,
        );
        const category = JSON.parse(
          result.result.message.content.find((c) => c.type === "text")?.text ||
            "",
        );
        console.dir(
          {
            ...originalTicket,
            ...category,
          },
          { depth: 3 },
        );
        break;
      case "errored":
        if (result.result.error.error.type === "invalid_request_error") {
          // Request body must be fixed before re-sending request
          console.log(`Validation error: ${result.custom_id}`);
        } else {
          // Request can be retried directly
          console.log(`Server error: ${result.custom_id}`);
        }
        break;
      case "expired":
        console.log(`Request expired: ${result.custom_id}`);
        break;
    }
  }

  console.log("Total tokens usage", usage);
};

export default messageBatches;
