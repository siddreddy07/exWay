
import { DefaultEmbeddingFunction } from "@chroma-core/default-embed";
import chromaCollectionPromise from "../config/chroma.js";


const embedder = new DefaultEmbeddingFunction();

export async function queryChroma(question) {
  try {
    // Wait for Chroma collection connection
    const collection = await chromaCollectionPromise;

    // 1️⃣ Generate embeddings for the user's question
    const queryEmbedding = await embedder.generate([question]); // Always pass as array

    // 2️⃣ Query the vector DB for the most relevant chunks
    const results = await collection.query({
      queryEmbeddings: queryEmbedding, // Array of embeddings
      nResults: 3, // Number of top matches
    });

    // 3️⃣ Combine the top documents into a single context
    const context = results.documents?.flat()?.join("\n") || "No context found.";

    console.log("🔍 Retrieved context from Chroma:\n", context);

    return context;
  } catch (err) {
    console.error("❌ Error querying Chroma:", err);
    return "No context retrieved due to an error.";
  }
}
