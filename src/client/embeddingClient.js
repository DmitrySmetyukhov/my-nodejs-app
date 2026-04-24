const OLLAMA_URL = "http://localhost:11434/api/embeddings";

export async function createEmbedding(text) {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "nomic-embed-text",
      prompt: text,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to get embedding from Ollama");
  }

  const data = await response.json();
  return data.embedding;
}