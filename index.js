import Anthropic from "@anthropic-ai/sdk";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const filePath = process.argv[2];

if (!filePath) {
  console.log("Please provide a file path");
  process.exit(1);
}

const text = fs.readFileSync(filePath, "utf-8");

async function run() {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 800,
    messages: [
      {
        role: "user",
        content: `Analyze this document:

${text}

Return:
1. Summary
2. Risks
3. Key requirements
4. Recommendations`,
      },
    ],
  });

  console.log(response.content[0].text);
}

run();