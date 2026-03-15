import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { UserContext } from "./context/UserContext ";
import { MessageContext } from "./context/MessagesContext";

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const socket = useRef(null);

  const [data,setdata] = useState()

  const {user,onlineusers,setonlineusers} = useContext(UserContext)

  const { messages,addMessage,recieveMessage,streamedText,msgloading,setmsgloading,setStreamedText } = useContext(MessageContext)

  useEffect(() => {
    if(user){
      socket.current = io("http://localhost:8080", {
        transports: ["websocket"],
      });
  
      // ✅ Listen for the "connected" event once globally
      socket.current.on("connected", (data) => {
        console.log("🟢 Connected:", data.userId);

      socket.current.emit("user-online",user.id)
      setdata(user)

      
    socket.current.on('online-users',(onlineusersId)=>{
      setonlineusers(onlineusersId)
      console.log("Online Users : ",onlineusersId)
    })
        
      });

      
    socket.current.on("ai-stream", (text) => {
      console.log("text : ",text)
      setmsgloading(false)
      setStreamedText(prev => prev+text);
    });

    socket.current.on("ai-done", (fullText) => {
      console.log("Data ",fullText)
      setmsgloading(false)
      addMessage('ai',fullText)
      console.log("AI finished streaming");
      setStreamedText("")
    });


    socket.current.on("user-message",(newmessage)=>{
      console.log("New Message : ",newmessage)
      recieveMessage(newmessage)
    })

    socket.current.on("ai-error", (err) => {
      console.error("AI Error:", err);
    });


      return () => {
        socket.current.disconnect();
      };
    }

  }, [user]);

  return (
    <SocketContext.Provider value={{socket,data,setdata}}>
      {children}
    </SocketContext.Provider>
  );
};
