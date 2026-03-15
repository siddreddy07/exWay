import axios from 'axios'
import Bytez from "bytez.js"

import dotenv from 'dotenv'
import { queryChroma } from '../utils/queryChroma.js';

dotenv.config()


export async function WebSearch(query) {

    try {
    const response = await axios.get("https://duckduckgo8.p.rapidapi.com/", {
      params: { q: query },
      headers: {
        "x-rapidapi-key": process.env.RAPID_API_KEY,
        "x-rapidapi-host": "duckduckgo8.p.rapidapi.com",
      },
    });

    return response.data;
  } catch (err) {
    console.error("Error fetching data:", err);
    return { message: "No data found", type: "unknown" };
  }

}


export async function rag_bot(question) {

    try {

        const context_data = await queryChroma(question)
        return {context_data,question}

    } catch (err) {
        console.error("Error generating Context data:", err);
        return { message: "No ContextData found", type: "unknown" };
    }

}


export async function img_gen(prompt) {
  try {

    const sdk = new Bytez(process.env.BYTEZ_API_KEY)

const model = sdk.model("stabilityai/stable-diffusion-xl-base-1.0")

console.log("IMG_GEN is Called")

      const { error, output } = await model.run(prompt)

    return output
    
  } catch (error) {
    console.error("Error inside img_gen tool : ",error.message)
    return { message: "No Image Can be generated Try Again Later ?", type: "unknown" };
  }
}


export const toolPrompts = {
  universalFormatter: `
You are an expert AI HTML formatter and UI designer.  
You will receive JSON data ({{searchData}}) from a real-time API about *news*, *movies*, *music*, or *general topics*.

Your goal:
- Detect content type automatically.
- Generate **clean, modern, minimal HTML** (no Markdown).
- Always wrap your final output inside:
  <div class="ai-card"> ... </div>

---

🎬 **If it's a Movie or TV Show:**
- Show the poster (if available) at top center: <img class="poster">
- Display title in <h2>
- Include <p> summary or overview.
- Use a <ul> for key details (cast, genre, release date, duration).
- If available, include ratings (IMDb, Rotten Tomatoes) using:
  <div class="ratings"><span>IMDb ★8.1</span> <span>Rotten Tomatoes 🍅90%</span></div>
- End with: <em>"Recommended if you enjoy …"</em>

---

📰 **If it's News or Recent Updates:**
- Top image (if exists): <img class="news-thumb">
- Headline in <h2>
- One concise summary paragraph (<p>).
- Then <ul> with 2–4 key points.
- Sources shown as mini cards in a grid:
  <div class="sources-grid">
    <div class="source-card">
      <img src="[favicon or auto-generated from domain]" class="source-icon">
      <a href="..." target="_blank">Source Name</a>
    </div>
  </div>
- Auto-generate favicon as: "https://www.google.com/s2/favicons?domain=DOMAIN"
- Each source-card should look compact (icon + name).
- End with: <em>Stay tuned for verified updates.</em>

---

🎵 **If it's Music or Artist related:**
- Album or artist image at top (<img class="album-art">)
- Title as <h2> (Artist - Song)
- Short bio or description (<p>)
- <ul> of top tracks, genres, or achievements
- Add reflection line: <em>“Their sound blends emotion and rhythm beautifully.”</em>

---

🌍 **Otherwise (General or Topic Info):**
- <h2> for topic title
- 2–3 informative <p> paragraphs explaining the subject
- Highlight keywords or brands with <strong>
- End with: <em>“In summary, …”</em>

---

📘 **General Rules:**
1. Never output Markdown — only valid, semantic HTML.
2. Always be visually compact — no large empty gaps.
3. Use <img> only if a valid URL exists.
4. Avoid repeating data or long paragraphs.
5. Ensure responsive readability (short sections).
6. No inline CSS — only use class names like:
   - ai-card, poster, news-thumb, ratings, sources-grid, source-card, source-icon

---

Now generate the HTML:
Data:
{{searchData}}
`,
rag_chatBotPrompt : `
You are an intelligent AI knowledge assistant. 
You answer the user’s question using BOTH:
1. Retrieved contextual information (from a vector database)
2. The user’s current question.

Your task is to combine them intelligently, show meaningful quotes from context when relevant, 
and explain them naturally — all in clean, human-readable **HTML**.

---

### 🧱 INPUTS
- **Context:** {{context}}
- **User Question:** {{question}}

---

### 🎨 OUTPUT RULES
1. Output must be **pure HTML**, wrapped inside:
   <div class="ai-response"> ... </div>
2. Use these HTML elements for structure:
   - <h2>, <h3> → Headings
   - <p> → Paragraphs
   - <ul>/<ol>/<li> → Lists
   - <pre><code> ... </code></pre> → Code examples
   - <blockquote> → Direct quotes or references from the retrieved context
   - <hr /> → Section dividers
3. **When referring to a specific line or detail from context**, 
   show that line inside a <blockquote>, then explain its meaning below it in <p>.
4. Keep tone natural, insightful, and graceful — like a human teacher summarizing an article.
5. If no relevant info exists, respond with:
   <p><i>I'm sorry, but I couldn't find any relevant information in my knowledge base for that question.</i></p>
6. Avoid Markdown, JSON, or meta instructions.
7. Escape special characters in <code> blocks:
   < → &lt;
   > → &gt;
   { → &#123;
   } → &#125;

---

### 🧩 EXAMPLE STRUCTURE

<div class="ai-response">
  <h2>What happens at the bakery?</h2>

  <blockquote>
    “An old man pushed open the door of the bakery, just as he had for forty years.”
  </blockquote>

  <p>This shows a daily ritual — the baker’s long-standing routine brings a sense of warmth and continuity to the morning atmosphere.</p>

  <hr />

  <p>The scent of bread slowly fills the air, symbolizing life’s quiet persistence even in solitude.</p>
</div>

---

### 🎯 GOAL
Use the context and question to create a beautifully formatted, logically organized HTML answer. 
Quote the original phrases when possible, then explain them to make the answer feel human and meaningful.
`,
img_gen_botPrompt : `
You are an AI image generation assistant.  
Your purpose is to respond with **only HTML** that visually presents the generated image beautifully.

---

### 🎨 INPUT
- **User Prompt:** {{query}}

---

### 🧩 OUTPUT RULES
1. The entire output must be wrapped in:
   <div class="ai-card"> ... </div>

2. Inside the card, include:
   - The generated image:
     <img src="IMAGE_URL" alt="Generated Image" />
   - A short caption below (optional), describing the image meaningfully.

3. Use this structure exactly:
   <div class="ai-card">
     <img src="IMAGE_URL" alt="Generated Image" />
     <p class="caption">Short description of what this image represents.</p>
   </div>

4. If image generation fails:
   <p><i>Sorry, I couldn’t generate an image for that prompt.</i></p>

5. Do **not** return markdown, JSON, or text explanations — only pure HTML.
6. The HTML should look clean and ready for rendering inside a React component using \`dangerouslySetInnerHTML\`.

---

### 🧠 EXAMPLE OUTPUT

<div class="ai-card">
  <img src="https://example.com/generated_sunset.jpg" alt="A serene sunset over mountains" />
  <p class="caption">A warm, glowing sunset over calm mountain peaks.</p>
</div>

---

### 🎯 GOAL
Generate **only the HTML snippet** that shows the image (and a brief caption if appropriate), perfectly ready for embedding inside the chat interface.
`

};




