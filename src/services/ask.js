import { search } from "./ragService.js";

export async function ask(question) {
  const results = await search(question);

  return {
    answerContext: results.map((r) => r.text).join("\n\n---\n\n"),
    sources: results,
  };
}