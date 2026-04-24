import { chunkText } from "./chunker.js";
import { createEmbedding } from "../client/embeddingClient.js";
import { loadVectors, saveVectors, cosineSimilarity } from "./vectorStore.js";

export async function indexDocument(text, source = "doc") {
  const chunks = chunkText(text);
  const vectors = loadVectors();

  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);

    vectors.push({
      text: chunk,
      embedding,
      source,
    });
  }

  saveVectors(vectors);

  return chunks.length;
}

export async function search(query, topK = 3) {
  const queryEmbedding = await createEmbedding(query);
  const vectors = loadVectors();

  const scored = vectors.map((v) => ({
    ...v,
    score: cosineSimilarity(queryEmbedding, v.embedding),
  }));

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}