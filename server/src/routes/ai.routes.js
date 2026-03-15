import express from 'express'
import { handleAIChat } from '../controllers/ai.controller.js'

const router = express.Router()



export default (io) => {
    router.post("/chat",(req,res)=>{handleAIChat(req,res,io)})
    return router
}