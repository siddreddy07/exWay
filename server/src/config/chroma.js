
import { CloudClient } from "chromadb";
import dotenv from "dotenv";

dotenv.config();

const client = new CloudClient({
  apiKey: process.env.CHROMA_API_KEY,
  tenant: process.env.CHROMA_TENANT,
});

const chromaCollectionPromise = client.getOrCreateCollection({
  name: process.env.CHROMA_DATABASE || "rag_docs",
  path:"http://localhost:5173"
});

export default chromaCollectionPromise;
