import { search } from "./ragService.js";

export async function searchTool(query) {
  const results = await search(query, 3);

  return results.map(r => ({
    text: r.text,
    score: r.score,
  }));
}

// 🔥 единая точка вызова инструментов
export async function executeTool(action) {
  switch (action.tool) {
    case "search":
      return await searchTool(action.input);
    default:
      throw new Error(`Unknown tool: ${action.tool}`);
  }
}