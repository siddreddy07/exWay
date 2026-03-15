import { Type } from "@google/genai";
import genAI from "../services/geminiClient.js";
import { img_gen, rag_bot, toolPrompts, WebSearch } from "../tools/agentic.tools.js";
import { getSocketId } from "../../server.js";



export const SearchFunc = {
    name:"get_search_summary",
    description: "Fetches information or news related to a topic, movie, or keyword.",
    parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "Search keyword, e.g., 'Oppenheimer movie', 'latest AI news', 'Nike'.",
      },
    },
    required: ["query"],
  },
}


export const rag_chatBot = {
    name:"rag_chatBot",
    description: "Use this when the user asks any question that requires factual, document-based, or context-aware information. This tool searches the Chroma vector database for the most relevant stored chunks related to the user's query, and then generates a clear, human-readable answer using that context.",
    parameters:{
        type:Type.OBJECT,
        properties:{
            query:{
                type:Type.STRING,
                description: "The user's input question or message for which contextual information should be retrieved and an answer generated.",
            }
        },
        required:["query"]
    }
}


export const img_gen_bot = {
  name:"img_gen_bot",
  description:"Generates a unique, high-quality image based on the user's text prompt. Use this tool whenever the user requests image creation, visual generation, art rendering, or any picture representation from text.",
  parameters:{
    type:Type.OBJECT,
    properties:{
      query:{
        type:Type.STRING,
        description:"The text prompt describing what image to generate — includes subject, style, mood, and details (e.g., 'a futuristic city at sunset in cyberpunk style')."
      }
    },
    required:["query"]
  }
}


export const baseSystemPrompt = `
You are an AI response formatter.  
Convert the message ({{message}}) into clean, minimal, valid HTML.

---

### RULES
1. Output **only HTML**, wrapped in:
   <div class="ai-card"> ... </div>

2. Use structure based on content type:
   - <h2>, <h3> → main/sub headings  
   - <p> → normal explanations (avoid breaking one-liners into many <p>)  
   - <ul>/<ol>/<li> → bullet points  
   - <pre><code>...</code></pre> → code examples (escape <, >, {, })  
   - <blockquote> → short tips, notes, or quotes  
   - <hr /> → section divider  
   - <table><tr><th>...</th><td>...</td></tr></table> → comparisons, feature lists, or “difference between” type answers

3. Keep explanations **beginner-friendly**, clean, and logically ordered:
   - Short intro  
   - Core explanation  
   - Example or table  
   - Quick takeaway/tip

4. **For general chats** (like greetings, thanks, or small talk):
   → reply naturally inside <div class="ai-card"><p>...</p></div>

5. Never use Markdown, JSON, or <br> spam.

---

### GOAL
Produce well-balanced HTML for chat display — visually clean, semantically correct, and easy to read with CSS.
`;







export const handleAIChat = async(req,res,io)=>{

    try {
        
        const {userId,message} = req.body;

        const socketId = getSocketId(userId)

        console.log("Socket ID :",socketId)

        const roomId = `${socketId}_ai`

        console.log("Room ID : ",roomId)

        console.log("Inside HandleChat")

        const firstresponse = await genAI.models.generateContent({
            model:"gemini-2.5-flash",
            contents: [
  {
    role: "user",
    parts: [
      {
        text: `
You are an intelligent assistant with access to three special tools.  
Use them **only when appropriate**, otherwise chat normally.

---

### ⚙️ TOOL DECISION RULES

1. 📰 **get_search_summary**
   - Use ONLY if the user asks for **real-time, current, or trending** information.
   - Trigger this if question includes any of:
     "today", "latest", "current", "now", "trending", "news", "weather", "stock",
     "live update", "today's report", or any other time-sensitive topics.

2. 📚 **rag_chatBot**
   - Use ONLY if the user's question seems related to **stored or uploaded documents**, such as:
       - "according to the document"
       - "in the website content"
       - "from the uploaded file"
       - "based on the PDF"
       - "what did the docs say about..."
   - Or if the user’s question clearly refers to internal or contextual data 
     (like company info, project details, or previously stored website text).

3. 🎨 **img_gen_bot**
   - Use ONLY if the user explicitly asks for **image generation**, **visuals**, **artwork**, or **pictures**.
   - Trigger this for phrases like:
     - "generate an image of..."
     - "show me a picture of..."
     - "create a 3D icon / logo / illustration..."
     - "make art / design / render..."
   - The tool expects a text prompt describing what image to generate (style, subject, details).

4. 💬 **Normal Chat**
   - For all other general reasoning, advice, explanation, or conversation queries.

---

### 🧩 USER MESSAGE:
${message}

---

### 🧠 TASK
Analyze the user’s message carefully.  
Decide intelligently:
- whether to use **get_search_summary**,  
- **rag_chatBot**,  
- **img_gen_bot**,  
- or respond normally.

If a tool is required, respond in a way that triggers it properly.  
If not, just reply naturally.
`
      },
    ],
  },
],

             config: {
        tools: [{ functionDeclarations: [SearchFunc,rag_chatBot,img_gen_bot] }],
      },
        })



        const funcCalls = firstresponse.functionCalls || []
        

         let fullText = "";


         if(funcCalls.length > 0){
            const funcCall = funcCalls[0]
            console.log("AI requested tool : ",funcCall.name,funcCall.args)

            if(funcCall.name === 'get_search_summary'){
                const data = await WebSearch(funcCall.args.query)
                const formattedPrompt = toolPrompts.universalFormatter.replace(
          "{{searchData}}",
          JSON.stringify(data, null, 2)
        );
        


           const follow = await genAI.models.generateContentStream({
          model: "gemini-2.5-flash",
          contents: [{ role: "user", parts: [{ text: formattedPrompt }] }],
        });

        for await (const chunk of follow) {
          const text = chunk.text;
          if (text) {
            fullText += text;
            io.to(roomId).emit("ai-stream", text);
          }
        }
      } 

            else if (funcCall.name === 'rag_chatBot'){

                const data = await rag_bot(funcCall.args.query)

                const formattedPrompt = toolPrompts.rag_chatBotPrompt   
                                                                     .replace('{{context}}', JSON.stringify(data))
                                                                    .replace('{{question}}', message);

                const ragfollow = await genAI.models.generateContentStream({
                     model: "gemini-2.5-flash",
                    contents: [{ role: "user", parts: [{ text: formattedPrompt }] }]
                })

                for await (const chunk of ragfollow){
                    const text = chunk.text
                    if (text){
                        fullText += text;
                        io.to(roomId).emit("ai-stream",text)
                    }
                }

            }
            else if (funcCall.name === 'img_gen_bot'){

                const data = await img_gen(funcCall.args.query)

                const formattedPrompt = toolPrompts.img_gen_botPrompt.replace('{{query}}',data)

                const img_gen_follow = await genAI.models.generateContent({
                  model:"gemini-2.5-flash",
                  contents:[{role:"user",parts:[{text:formattedPrompt}]}]
                })

                fullText = img_gen_follow.text

            }


            }


            else{

                const stream = await genAI.models.generateContentStream({
                    model: "gemini-2.5-flash",
                contents: [{ role: "user", parts: [{ text: baseSystemPrompt.replace("{{message}}",message) }] }],
                })
                   
                for await (const chunk of stream) {
         fullText += chunk.text;
          console.log("Text :",chunk.text)
         io.to(roomId).emit("ai-stream", chunk.text);
        }

            }

io.to(roomId).emit("ai-done",fullText)

    

    } catch (error) {
        console.error("AI error : ",error)
            const roomId = req.body?.userId ? `${req.body.userId}_ai` : null;
            if (roomId) io.to(roomId).emit("ai-error", "Something went wrong");
     res.status(500).json({ error: "Internal Server Error" });
    }

}