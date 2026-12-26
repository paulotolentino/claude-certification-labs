import client from "../claude-initializer.ts";
import type {
  Tool,
  MessageParam,
  MessageContentParam,
} from "@anthropic-ai/sdk/resources/messages/messages";
import { z } from "zod";
import { getBalance, listAccounts } from "../shared/banking/accounts.ts";

const MAX_ITERATIONS = 10;

const GetBalanceParamsSchema = z.object({
  accountId: z.string().regex(/^ACC-\d{3}$/),
});

const loggedUser = "USER-001";
const toolsMap = new Map<string, Function>([
  [
    "get_balance",
    ({ accountId }: { accountId: string }) =>
      getBalance({ accountId, userId: loggedUser }),
  ],
  ["list_accounts", () => listAccounts(loggedUser)],
]);

const validateParams = (name: string, args: unknown) => {
  switch (name) {
    case "get_balance":
      return GetBalanceParamsSchema.parse(args);
    default:
      // Validation not required
      return args;
  }
};

const invokeTool = (name: string, args: unknown) => {
  const fn = toolsMap.get(name);
  if (!fn) throw new Error(`Unknown tool: ${name}`);
  const validatedArgs = validateParams(name, args);
  return JSON.stringify(fn(validatedArgs));
};

const tools: Tool[] = [
  {
    name: "get_balance",
    description: "Retrieve the current balance of a bank account.",
    strict: true,
    input_schema: {
      additionalProperties: false,
      type: "object",
      properties: {
        accountId: {
          type: "string",
          description:
            "The ID of the account to retrieve the balance for, e.g. ACC-001",
        },
      },
      required: ["accountId"],
    },
  },
  {
    name: "list_accounts",
    description:
      "List available bank account IDs and their currencies. Does not return balances.",
    input_schema: {
      additionalProperties: false,
      type: "object",
    },
  },
];

const toolUse = async () => {
  const conversationHistory: MessageParam[] = [];
  const model = process.env.CLAUDE_MODEL!;
  const systemPrompt =
    "You are a banking assistant. Use the available tools to retrieve account information. Never invent account balances.";
  const loggedUser = {
    message:
      "What are the individual balances of accounts ACC-001 and ACC-003?",
    id: "USER-001",
  };
  conversationHistory.push({ role: "user", content: loggedUser.message });

  let finished = false;
  let iterations = 0;
  do {
    console.log("\n\nHistórico:");
    console.dir(conversationHistory, { depth: 6 });
    const messages = await client.messages.create({
      max_tokens: 512,
      model,
      system: systemPrompt,
      messages: conversationHistory,
      tools: tools,
    });

    conversationHistory.push({
      role: "assistant",
      content: messages.content,
    });

    if (messages.stop_reason === "tool_use") {
      const toolUseList = messages.content.filter(
        (item) => item.type === "tool_use",
      );
      const toolResults: MessageContentParam = [];
      for (const tool of toolUseList) {
        try {
          console.log(
            `invoke function ${tool.name} passing parameters:`,
            tool.input,
          );
          const toolResult = invokeTool(tool.name, tool.input);
          toolResults.push({
            type: "tool_result",
            tool_use_id: tool.id,
            content: toolResult,
          });
        } catch (error) {
          toolResults.push({
            type: "tool_result",
            tool_use_id: tool.id,
            is_error: true,
            content: (error as any).message,
          });
        }
      }
      conversationHistory.push({
        role: "user",
        content: toolResults,
      });
    } else {
      finished = true;
    }

    console.dir(messages, { depth: 6 });

    iterations++;
  } while (!finished && iterations < MAX_ITERATIONS);
};

export default toolUse;
