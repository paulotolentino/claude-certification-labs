import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
  throw new Error("ANTHROPIC_API_KEY is not set");
}

if (!process.env.CLAUDE_MODEL) {
  throw new Error("CLAUDE_MODEL is not set");
}

const client = new Anthropic({
  apiKey: apiKey,
});

export default client;
