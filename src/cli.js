import { Command } from "commander";
import { readFile } from "./utils/fs.js";
import { indexDocument, search } from "./services/ragService.js";
import { askRAG } from "./services/askRAG.js";
import { docAgent } from "./agents/docAgent.js";

const program = new Command();

program
  .name("doc-rag")
  .description("Local RAG system with Ollama embeddings")
  .version("1.0.0");

//
// 📥 INDEX
//
program
  .command("index")
  .requiredOption("-f, --file <path>")
  .action(async (opts) => {
    console.log("📄 Reading file...");

    const text = readFile(opts.file);

    console.log("🧠 Indexing document...");

    const count = await indexDocument(text, opts.file);

    console.log(`✅ Indexed ${count} chunks`);
  });

//
// 🔍 SEARCH
//
program
  .command("ask")
  .requiredOption("-q, --query <text>")
  .action(async (opts) => {
    console.log("🔎 Searching + generating answer...\n");

    const result = await askRAG(opts.query);

    console.log("=== ANSWER ===\n");
    console.log(result.answer);

    console.log("\n=== SOURCES ===\n");

    result.sources.forEach((r, i) => {
      console.log(`[${i + 1}] score: ${r.score.toFixed(3)}`);
      console.log(r.text);
      console.log("\n---\n");
    });
  });

  program
  .command("agent")
  .requiredOption("-q, --query <text>")
  .action(async (opts) => {
    console.log("🤖 Running agent...\n");

    const result = await docAgent(opts.query);

    console.log("\n=== AGENT RESULT ===\n");
    console.log(result);
  });

program.parse(process.argv);