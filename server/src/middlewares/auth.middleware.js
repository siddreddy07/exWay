import jwt from "jsonwebtoken"
import dotenv from 'dotenv'

dotenv.config()

export const authRoute = (req,res,next)=>{

    try {
        const {token} = req.cookies
    
        if(!token){
            return res.status(400).json({success:false,message:'Not authorized'})
        }

        const decode = jwt.verify(token,process.env.JWT_SECRET)
        req.user = decode
        next()

    } catch (error) {
        return res.status(500).json({success:false,message:'Invalid or expired token'})
    }

}