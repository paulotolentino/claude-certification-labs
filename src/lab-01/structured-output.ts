import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import client from "../claude-initializer.ts";

interface TicketClassification {
  category: "billing" | "technical" | "account" | "other";
  priority: "low" | "medium" | "high";
  summary: string;
  requiresHumanReview: boolean;
}

const TicketClassificationSchema = z.object({
  category: z.enum(["billing", "technical", "account", "other"]),
  priority: z.enum(["low", "medium", "high"]),
  summary: z.string(),
  requiresHumanReview: z.boolean(),
});

const structuredOutputA = async () => {
  const model = process.env.CLAUDE_MODEL!;
  const systemPrompt = `You are a ticket classification assistant. Classify the user's message into a structured format according to the TicketClassification interface. No text, just the JSON representation of the object.
interface TicketClassification {
  category: "billing" | "technical" | "account" | "other";
  priority: "low" | "medium" | "high";
  summary: string;
  requiresHumanReview: boolean;
}. The only output should be the JSON object representing the ticket classification.`;
  const userMessage = `I was charged twice for my subscription this month. Please refund the extra payment.`;

  const message = await client.messages.create({
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    model: model,
  });
  console.dir(message, { depth: 3 });
  const ticketClassification: TicketClassification = JSON.parse(
    message.content
      .filter((c) => c.type === "text")
      .map((c) =>
        c.text.replaceAll("\n", "").replaceAll("`", "").replaceAll("json", ""),
      )
      .join(""),
  );
  console.dir(ticketClassification, { depth: 3 });
};

const structuredOutputB = async () => {
  const model = process.env.CLAUDE_MODEL!;
  const systemPrompt = `You are a ticket classification assistant. Classify the user's message into a structured format according to schema`;
  const userMessage = `I was charged twice for my subscription this month. Please refund the extra payment.`;

  const message = await client.messages.create({
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    model: model,
    output_config: {
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            category: {
              type: "string",
              enum: ["billing", "technical", "account", "other"],
            },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
            },
            summary: {
              type: "string",
            },
            requiresHumanReview: {
              type: "boolean",
            },
          },
          required: ["category", "priority", "summary", "requiresHumanReview"],
          additionalProperties: false,
        },
      },
    },
  });
  console.dir(message, { depth: 3 });
  const ticketClassification: TicketClassification = JSON.parse(
    message.content
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join(""),
  );
  console.dir(ticketClassification, { depth: 3 });
};

const structuredOutputC = async () => {
  const model = process.env.CLAUDE_MODEL!;
  const systemPrompt = `You are a ticket classification assistant. Classify the user's message into a structured format according to schema`;
  const userMessage = `I was charged twice for my subscription this month. Please refund the extra payment.`;

  const message = await client.messages.parse({
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    model: model,
    output_config: {
      format: zodOutputFormat(TicketClassificationSchema),
    },
  });
  console.dir(message, { depth: 3 });
  const ticketClassification: z.infer<typeof TicketClassificationSchema> =
    message.parsed_output!;
  console.dir(ticketClassification, { depth: 3 });
};

export default { structuredOutputA, structuredOutputB, structuredOutputC };
