import { anthropic } from "../client/anthropicClient.js";
import { executeTool } from "../services/tools.js";

export async function docAgent(question) {
  let state = {
    context: "",
    history: [],
  };

  for (let step = 0; step < 5; step++) {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: `
You are an AI agent.

You have access to tools:
- search: finds relevant document chunks

Current context:
${state.context}

Conversation history:
${JSON.stringify(state.history)}

User question:
${question}

You must respond in STRICT JSON format:

{
  "thought": "what you think",
  "action": {
    "type": "tool" | "final",
    "tool": "search",
    "input": "query string"
  },
  "final_answer": "only if type is final"
}

Rules:
- If you lack information → use search
- If you have enough → return final
- NEVER output anything except JSON
`,
        },
      ],
    });

    const text = response.content[0].text.trim();

    let parsed;

    try {
        const clean = extractJSON(text);
        parsed = JSON.parse(clean);
    } catch (e) {
      console.log("⚠️ JSON parse failed, retrying...");
      continue;
    }

    state.history.push(parsed.thought);

    // 🧠 если финальный ответ
    if (parsed.action.type === "final") {
      return parsed.final_answer;
    }

    // 🔧 вызываем инструмент
    if (parsed.action.type === "tool") {
      const toolResult = await executeTool(parsed.action);

      const toolText = toolResult
        .map((r) => r.text)
        .join("\n\n---\n\n");

      state.context += "\n\n" + toolText;
    }
  }

  return "Agent stopped after max steps";
}

function extractJSON(text) {
  // удаляем markdown
  text = text.replace(/```json|```/g, "").trim();

  // пытаемся найти JSON внутри текста
  const match = text.match(/\{[\s\S]*\}/);

  if (!match) throw new Error("No JSON found");

  return match[0];
}