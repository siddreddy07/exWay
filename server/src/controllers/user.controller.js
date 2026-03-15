import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { LoginUserSchema, registerUserSchema } from '../validations/userValidation.js'
import { success } from 'zod';
import { setAuthToken } from '../utils/generateToken.js';

const prisma = new PrismaClient()




export const register = async (req, res) => {
  try {
    const validation = registerUserSchema.safeParse(req.body);

    if (!validation.success) {
      console.log("Validation Error:", validation); 
      const errors = validation.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    const { name, email, password } = validation.data;

    const isUser = await prisma.user.findUnique({ where: { email } });
    if (isUser) {
      return res
        .status(401)
        .json({ success: false, message: "User already exists" });
    }

    const hashedPass = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: { name, email, password: hashedPass },
    });

    setAuthToken(res,newUser.id,newUser.name)

    return res.status(200).json({
      success: true,
      message: `User registered successfully! ID: ${newUser.id}`,
    });
  } catch (error) {
    console.error("Error in Register User:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};


export const login = async (req, res) => {
  try {
    const validation = LoginUserSchema.safeParse(req.body);

    if (!validation.success) {
      const errors = validation.error.issues.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));
      return res.status(400).json({ success: false, errors });
    }

    const { email, password } = validation.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid password" });
    }

    setAuthToken(res,user.id,user.name)

    return res.status(200).json({
      success: true,
      message: "User logged in successfully!",
      user: { id: user.id}
    });

  } catch (error) {
    console.error("Error in login:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


export const checkAuth = async (req,res)=>{

    try {

        const {user} = req
        console.log("User :",user)

        if(!user){
            return res.status(400).json({success:false,message:'Unauthorized'})
        }
        const userFound = await prisma.user.findUnique({where:{id:user.userId},select:{email:true,id:true,name:true}}) 

        if(!userFound){
          return res.status(401).json({success:false,message:'Unable to Find Authorized user'})
        }
        return res.status(200).json({success:true,message:userFound})

    } catch (error) {
        console.log("Error in checkauth",error.message)
        return res.status(500).json({success:false,message:'Internal Server Error'})
    }

} 



export const sendMessage = async(req,res,io)=>{

    try {

        const {recieverId,tempId,content} = req.body
        const senderId = req.user.userId

        if(!recieverId || !content || !senderId) {
            return res.status(400).json({success:false,message:'Unable to send Try Again Later.'})
        }

        const isReciever = await prisma.user.findUnique({where:{id:recieverId}})

        if(!isReciever) return res.status(401).json({success:false,message:'Reciever No longer a Part of This App'})

        let room = await prisma.chatRoom.findFirst({
            where:{
                isGroup:false,
                participants:{
                    every:{
                        userId:{in:[senderId,recieverId]}
                    }
                }
            },
            include:{
                participants:true
            }
        })

        if(!room){
            room = await prisma.chatRoom.create({
                data:{
                    isGroup:false,
                    participants:{
                        create:[
                            {userId:senderId},
                            {userId:recieverId}
                        ]
                    }
                },
                include:{
                    participants:true
                }
            })
        }


        const newmessage = await prisma.message.create({
            data:{
                content,
                sendersId:senderId,
                roomId:room.id
            },
            include:{
                sender:true
            }
        })


          io.to(room.id).emit("user-message", {...newmessage,tempId});
        return res.status(200).json({success:true,message:`Successfully sent message to : ${recieverId }`})

    } catch (error) {
        console.log("Error in Send message API",error.message)
    }

}



export const getMessages = async(req,res)=>{

  try {

    const {roomId} = req.params
    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const skip = (page-1) * limit


    const totalMessages = await prisma.message.count({where:{roomId}})

    const totalPages = Math.ceil(totalMessages/limit)

    const nextPage = page < totalPages ? page + 1:null

    const messages = await prisma.message.findMany({
      where:{roomId},
      orderBy:{createdAt:'desc'}, 
      skip,
      take:limit,
      include:{
        sender:{select:{id:true,name:true}}
      }
    })

    return res.status(200).json({
      success:true,
      data:messages,
      pagination:{
        currentPage:page,
        totalPages,
        limit,
        nextPage
      }
    })


  } catch (error) {
     console.error('Error inside getMessages : ',error.message);
    res.status(500).json({ success: false, message: "Internal Server error" });
  }

}


export const getRoomsbyloggedInUser = async(req,res)=>{

  try {

    const {userId} = req.user
    

  } catch (error) {
    
  }

}


export const getUsers = async(req,res)=>{

  try {

    const {userId} = req.user

    const chatrooms = await prisma.chatRoomParticipant.findMany({
      where:{userId},
      select:{
        room:{
          select:{
            id:true,
            participants:{
              where:{NOT:{userId}},
              select:{
                user:{
                  select:{
                    id:true,
                    name:true,email:true
                  }
                }
              }
            },
            messages:{
              take:1,
              orderBy:{createdAt:'desc'},
              select:{
                id:true,
                content:true,
                sendersId:true,
                createdAt:true
              }
            }
          }
        }
      }
    })


    const chatlist = chatrooms.map((entry)=>({
      user:entry.room.participants[0]?.user,
      roomId:entry.room.id,
      lastMessage:entry.room.messages[0] || null
    })) 

    return res.status(200).json({success:true,message:chatlist});

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }

}


export const logout = async(req,res)=>{

    res.clearCookie("token",{
        httpOnly:true,
        secure:process.env.NODE_ENV==='production',
        sameSite:process.env.NODE_ENV==='production' ? 'none' : 'strict' 
    })

    return res.status(200).json({ message: "Logged out successfully" });

}