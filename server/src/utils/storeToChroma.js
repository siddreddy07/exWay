import { DefaultEmbeddingFunction } from "@chroma-core/default-embed";
import chromaCollectionPromise from "../config/chroma.js";


const embedder = new DefaultEmbeddingFunction();

export async function storeToChroma(chunks, metadata) {
  try {
    const collection = await chromaCollectionPromise;

    const chunkArray = Array.isArray(chunks) ? chunks : [chunks];

    const ids = chunkArray.map((_, i) => `doc_${Date.now()}_${i}`);

    const embeddings = await Promise.all(
      chunkArray.map(async (chunk) => {
        const [embedding] = await embedder.generate([chunk]);
        return embedding;
      })
    );

    await collection.add({
      ids,
      documents: chunkArray,
      embeddings,
      metadatas: chunkArray.map(() => metadata),
    });

    console.log(`Stored ${chunkArray.length} chunks in chromaDb`);
    return true;
  } catch (error) {
    console.error("error inside storeToChroma:", error);
    return false;
  }
}
