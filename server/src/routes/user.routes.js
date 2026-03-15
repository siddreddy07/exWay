import express from 'express'
import { checkAuth, getMessages, getUsers, login, logout, register, sendMessage } from '../controllers/user.controller.js'
import { authRoute } from '../middlewares/auth.middleware.js'




const router = express.Router()


export default (io)=>{
    router.post('/login',(req,res)=>{login(req,res,io)})
    router.post('/signup',register)
    router.post('/logout',authRoute,logout)
    router.get('/get-users',authRoute,getUsers)
    router.post('/sendmsg',authRoute,(req,res)=>{sendMessage(req,res,io)})
    router.get('/get-messages/:roomId',authRoute,getMessages)
    router.get('/check-auth',authRoute,checkAuth)
    
    return router

}
