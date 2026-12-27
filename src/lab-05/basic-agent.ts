import { query } from "@anthropic-ai/claude-agent-sdk";

const basicAgent = async () => {
  const prompt =
    "What is the current balance of account ACC-001? Use the banking MCP server.";
  const model = process.env.CLAUDE_MODEL!;
  const q = query({
    prompt,
    options: {
      model,
      maxTurns: 5,
      settingSources: [],
      mcpServers: {
        banking: {
          type: "stdio",
          command: "npx",
          args: ["tsx", "src/lab-04/server.ts"],
        },
      },
      canUseTool: async (toolName, input) => {
        console.log("Permission callback:", {
          toolName,
          input,
        });
        if (
          toolName === "mcp__banking__get_balance" &&
          input.accountId === "ACC-002"
        ) {
          return {
            behavior: "allow",
            updatedInput: input,
          };
        }

        return {
          behavior: "deny",
          message: "Operation not authorized.",
        };
      },
    },
  });

  for await (const message of q) {
    console.dir(message, { depth: 6 });
  }
};

export default basicAgent;
