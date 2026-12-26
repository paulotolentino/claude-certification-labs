import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as z from "zod/v4";
import { getBalance } from "../shared/banking/accounts.ts";

const server = new McpServer({ name: "banking-mcp-server", version: "1.0.0" });

const LOGGED_USER_ID = "USER-001";
server.registerTool(
  "get_balance",
  {
    description:
      "Account balance and currency. Use to get balance. Do not use to get transactions.",
    inputSchema: z.object({ accountId: z.string() }),
  },
  ({ accountId }) => {
    const balance = getBalance({ accountId, userId: LOGGED_USER_ID });
    return {
      content: [
        { type: "text", text: `${balance.currency} ${balance.balance}` },
      ],
    };
  },
);

server.registerResource(
  "banking-policy",
  "banking://policies/account-access",
  {
    mimeType: "text/plain",
    description: `Use to get the banking policy.`,
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        text: `Users may only access their authorized accounts.

Account balances must never be disclosed to
unauthorized users.

The application must validate account access
before returning financial information.`,
      },
    ],
  }),
);

server.registerPrompt(
  "account-summary",
  {
    description: "Generate a summary of a bank account.",
    argsSchema: {
      accountId: z.string(),
    },
  },
  ({ accountId }) => ({
    messages: [
      {
        role: "user" as const,
        content: {
          type: "text" as const,
          text: `Retrieve the balance of account ${accountId} using
the available tools and generate a concise
financial summary.`,
        },
      },
    ],
  }),
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Banking MCP Server ready.");
}

main();
