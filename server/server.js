import {createServer} from 'node:http'
import express from 'express'
import cors from 'cors'
import { Server } from 'socket.io'
import cookieParser from 'cookie-parser'
import { PrismaClient } from '@prisma/client'


import aiRoutes from './src/routes/ai.routes.js'
import userRoutes from './src/routes/user.routes.js'
import chromaCollectionPromise from './src/config/chroma.js'



const app = express()

const prisma = new PrismaClient()

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser())

const server = createServer(app)
const io = new Server(server,{
    cors:{
        origin:"*",
        credentials: true,
    }
})


async function connectChroma() {
  try {
    const collection = await chromaCollectionPromise;
    console.log("✅ Connected to Chroma Cloud:", collection._name);
  } catch (error) {
    console.error("❌ Error connecting to Chroma Cloud:", error);
  }
}

connectChroma();

// const chunks = await prepareChunks(`
// 🌅 The Echoes of a Silent Morning

// The first light of dawn crept gently across the valley, spilling gold over the quiet roofs of the small town. 
// A soft mist hung above the river, curling like unspoken dreams. Birds began their morning chorus, not loudly, 
// but with a harmony so delicate it felt like nature itself was whispering.

// Mira stood by her window, watching the day awaken. The world outside her glass seemed slower, gentler, as if 
// time had paused to breathe. She had always loved this hour — the fragile balance between night’s retreat and 
// morning’s arrival. It was a time untouched by noise, by people, by hurry.

// But today felt different. The air was still, too still. Even the birds seemed hesitant. The old clock on her 
// shelf ticked with a clarity that made her uneasy. Something about the silence carried weight — not emptiness, 
// but expectation.

// Down in the street, an old man pushed open the door of the bakery, just as he had for forty years. The smell 
// of yeast and warm bread soon began to weave through the mist. A stray dog lifted its head, tail wagging faintly. 
// Life, as always, moved on — quietly, but persistently.

// Mira turned from the window, wrapping her shawl tighter. Today marked one year since her father’s passing. 
// He had loved mornings like this. He used to say that silence is not the absence of sound, but the presence 
// of meaning. She hadn’t understood that before — not until now.

// As she stepped outside, the earth felt soft beneath her feet. The town was beginning to stir, but she walked 
// to the riverbank before anyone could greet her. The water flowed slowly, carrying with it fallen leaves and 
// tiny reflections of light.

// For a moment, Mira closed her eyes and listened — not for words, but for what lay beneath them. The hum of the 
// earth, the distant cry of a bird, the faint memory of her father’s laughter. It was all there, in the silence.

// And for the first time in a long while, the quiet no longer felt empty. It felt alive.
// `,
// )

// await storeToChroma(chunks,{
//   source: "manual_test",
// });



app.get('/',(req,res)=>{
    res.send(`<h1>Hello World! </h1>`)
})

const userSocketMap = {};

io.on('connection',(socket)=>{
    console.log("A User Connected :",socket.id)


    socket.on("user-online",async(userId)=>{
      userSocketMap[userId] = socket.id
      console.log("OnlineUsers",userSocketMap)
      io.emit("online-users",Object.keys(userSocketMap))

        const rooms = await prisma.chatRoomParticipant.findMany({
    where: { userId },
  });

  console.log("Rooms the uconnected User with ID : "+userId+' has rooms : '+rooms)

  rooms.forEach((r) => {
    socket.join(r.roomId);
  });

    })

    socket.join(`${socket.id}_ai`)

    socket.emit('connected',{userId:socket.id})


    socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
    for (const userId in userSocketMap) {
    if (userSocketMap[userId] === socket.id) {
      delete userSocketMap[userId];
      break;
    }
  }
    socket.emit("online-users", Object.keys(userSocketMap));
  });

})



app.use("/api/ai",aiRoutes(io))
app.use("/api/user",userRoutes(io) )


export const getSocketId = (userId) => userSocketMap[userId];

server.listen(8080,()=>{
    console.log("Server running at http://localhost:8080")
})