export function chunkText(text, maxChars = 2000) {
  const paragraphs = text.split("\n\n");

  const chunks = [];
  let current = "";

  for (const p of paragraphs) {
    if ((current + p).length > maxChars) {
      chunks.push(current);
      current = p;
    } else {
      current += "\n\n" + p;
    }
  }

  if (current) chunks.push(current);

  return chunks;
}