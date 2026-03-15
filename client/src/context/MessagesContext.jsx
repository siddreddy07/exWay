import axios from "axios";
import { createContext, useState } from "react"

import { v4 as uuidv4 } from "uuid";



export const MessageContext = createContext()

export const MessageProvider = ({children})=>{

    const [messages,setmessages] = useState([])
    
     const [streamedText, setStreamedText] = useState(null);


     const [msgloading,setmsgloading] = useState(false)

     console.log("Message loading : ",msgloading)


    const addMessage = async(recieversid,userId,message,grasp,roomId)=>{
    

        try {

            const tempId = uuidv4();
            const text = message.trim()
            if(!text) return;
    
            const msg = {
                id:tempId,
                sender : userId ,
                text:message,
                ts:Date.now(),
                roomId
            }
            setmessages((prev)=>[...prev,msg])
    
            if(grasp === 'minds'){
                const res = await axios.post(`${import.meta.env.VITE_BACKEND_API}/user/sendmsg`,{recieverId:recieversid,tempId,content:message},{withCredentials:true})
                if(res.data){
                    console.log(res.data.message)
                }
            }
            
        } catch (error) {
            console.log("Error : ",error.message)
        }
        

    }



const recieveMessage = (newMessage) => {
    console.log("Inside Recieve Msg BEFORE set:", newMessage);

    const formatted = {
        id: newMessage.id,
        sender: newMessage.sendersId,
        text: newMessage.content,
        ts: newMessage.createdAt,
        roomId: newMessage.roomId
    };

    setmessages(prev => {
        console.log("Prev messages:", prev);

        // ✅ Only replace temp message for SENDER
        if (newMessage.tempId && prev.some(m => m.id === newMessage.tempId)) {
            const updated = prev.map(m =>
                m.id === newMessage.tempId ? formatted : m
            );
            console.log("Updated messages (sender):", updated);
            return updated;
        }

        const updated = [...prev, formatted];
        console.log("Updated messages (receiver):", updated);
        return updated;
    });

    console.log("Inside Recieve Msg AFTER set:", newMessage);
};


    const clearMessages = ()=>{
        setmessages([])
    } 


    const getAllMessages = async(roomId)=>{

        try {

            const res = await axios.get(`${import.meta.env.VITE_BACKEND_API}/user/get-messages/${roomId}`,{withCredentials:true})
            
            if(res.data){
                const {data} = res
                console.log("Data : ",data.data)

                const msgArray = data.data

                const msgs = msgArray.map(msg=>({
                    id:msg.id,
                    sender:msg.sendersId,
                    text:msg.content,
                    ts:msg.createdAt,
                    roomId:msg.roomId
                }))

                setmessages(prev => [...prev, ...msgs.reverse()]);

            }

        } catch (error) {
            console.log("Error inside getAllMessages : ",getAllMessages)
        }

    }


    return (
        <MessageContext.Provider value={{messages,addMessage,recieveMessage,streamedText,msgloading,setmsgloading,getAllMessages,setStreamedText,clearMessages}}>
            {children}
        </MessageContext.Provider>
    )

}