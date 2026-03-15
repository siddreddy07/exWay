import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function prepareChunks(text) {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500, // split text every 500 characters
    chunkOverlap: 50, // small overlap for context
  });

  const chunks = await splitter.splitText(text);
  console.log("🧩 Created", chunks.length, "chunks");
  return chunks;
}
