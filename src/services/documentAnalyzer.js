import { anthropic } from "../client/anthropicClient.js";
import { chunkText } from "./chunker.js";

export async function analyzeDocument(text, mode = "full") {
  const chunks = chunkText(text);

  const partialResults = [];

  for (const [index, chunk] of chunks.entries()) {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: buildChunkPrompt(chunk, mode, index + 1, chunks.length),
        },
      ],
    });

    partialResults.push(response.content[0].text);
  }

  // финальная агрегация
  return await synthesize(partialResults, mode);
}

function buildChunkPrompt(chunk, mode, index, total) {
  return `
You are analyzing part ${index}/${total} of a document.

Content:
${chunk}

Task mode: ${mode}

Extract:
- key insights
- risks
- important requirements
`;
}

async function synthesize(parts, mode) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content: `
You are synthesizing analysis from multiple document chunks.

Combine and deduplicate:

${parts.join("\n\n---\n\n")}

Return final structured output:

1. Summary
2. Risks
3. Key requirements
4. Recommendations
`,
      },
    ],
  });

  return response.content[0].text;
}