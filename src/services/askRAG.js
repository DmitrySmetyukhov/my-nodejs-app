import { search } from "./ragService.js";
import { anthropic } from "../client/anthropicClient.js";

export async function askRAG(question) {
  // 🔍 1. Поиск релевантных кусков
  const results = await search(question, 3);

  if (results.length === 0) {
    return "No relevant information found.";
  }

  // 📦 2. Собираем контекст
  const context = results
    .map((r, i) => `Chunk ${i + 1}:\n${r.text}`)
    .join("\n\n---\n\n");

  // 🤖 3. Формируем prompt
  const prompt = `
You are an assistant analyzing documents.

Answer the question using ONLY the provided context.

Context:
${context}

Question:
${question}

Return a clear and structured answer.
`;

  // 🧠 4. Запрос к Claude
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 800,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  // 📤 5. Возврат ответа
  return {
    answer: response.content[0].text,
    sources: results,
  };
}