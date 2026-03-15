import { IconCheck, IconInfoCircle, IconPlus } from "@tabler/icons-react"
import { ArrowUpIcon, icons, Search } from "lucide-react"
import { BsGlobeCentralSouthAsia } from "react-icons/bs";
import { BiSolidBrain } from "react-icons/bi";

import {MessageContext} from "../context/MessagesContext"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { RiAttachment2 } from "react-icons/ri"
import { useContext, useEffect, useRef, useState } from "react";
import { SocketContext } from "@/SocketContext";
import { UserContext } from "@/context/UserContext ";
import { useParams } from "react-router-dom";

export function AiInput() {

    const [selectedoptionname , setselectedoptionname] = useState("")

    const { user, setUser } = useContext(UserContext);

    const {grasp} = useParams()

    const graspTypes = {
  "ai-chat": "",
  "text-img": "An image needs to be generated based upon the user prompt and there is a tool for that which i already mentioned",
  "rag_bot": "A source is already provided (source is in either pdf or docx) so based upon that the user is asking the question"
};


    console.log("user :",user)




      const [text,settext] = useState("")

  const { messages,addMessage,streamedText,msgloading,setmsgloading,setStreamedText } = useContext(MessageContext)

  const {fileData,addfileData} = useContext(UserContext)

  const [isuploaded,setisuploaded] = useState(true)

  
    const {socket,data} = useContext(SocketContext) 

const handleSend = async () => {
  if (!text.trim()) return;

  if (socket.current) {
  
      console.log("Connected:", data.id);
      addMessage(data?.id,text);
      setmsgloading(true)
      const userId = data.id;
      sendMessage(userId, text);
    
  } else {
    addMessage(user.id, text);
    sendMessage(user.id, text);
  }

  settext("");
};


const sendMessage = async (id, text) => {
  try {
    await fetch(`${import.meta.env.VITE_BACKEND_API}/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId:id, message: `${text} ${graspTypes[grasp.toLowerCase()]} `  }),
    });
  } catch (err) {
    console.error("Error sending message:", err);
  }
};


const fileInputRef  = useRef(null)

const handlefileClick = ()=>{
  fileInputRef.current?.click()
}


const handleFileChange = (e)=>{

  const file = e.target.files[0]
  if(!file) return

  const allowedTypes = [
    "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ] 

  if(!allowedTypes.includes(file.type)){
    alert("Please select PDF or DOC file")
    e.target.value=""
    addfileData(null)
    return
  }

  const maxSize = 10*1024*1024
  if(file.size > maxSize){
    alert('File size must be below 10 MB !')
    e.target.value=""
    addfileData(null)
    return
  }


  console.log("File : ",file.size)

    const ext = file.name.split(".").pop().toLowerCase();
  const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);

    addfileData({
      name: file.name,
      type: ext,
      size: `${sizeInMB} MB`,
    });



}



console.log("Messages : ",messages)


  return (
    <div className="grid mb-4 w-full max-w-sm gap-6">
        
      
      <InputGroup>
        <InputGroupTextarea value={text} onChange = {(e)=> settext(e.target.value)} placeholder="Ask, Search or Chat..." />
        <InputGroupAddon align="block-end">
              <input type="file" ref={fileInputRef} id="fileinput" accept=".pdf,.doc,.docx" className="hidden" onChange={(e)=>handleFileChange(e)}/>
          
          <DropdownMenu>


            <DropdownMenuTrigger asChild>
              <InputGroupButton 
            variant="outline"
            className={`rounded-full ${grasp.toLowerCase() === 'rag_bot' ? '' : 'hidden'} cursor-pointer `}
            size={`icon-xs`}
             onClick={handlefileClick}
          >
            {/* {
              selectedoptionname && selectedIconObj ? <span className="flex text-white items-center gap-1"><selectedIconObj.icon/>{selectedoptionname}</span> : 
             
            } */}
            <IconPlus />
          </InputGroupButton>
            </DropdownMenuTrigger>

          </DropdownMenu>
          
          <InputGroupText className="ml-auto"></InputGroupText>
          <InputGroupButton
          onClick={handleSend}
            variant="default"
            className="rounded-full cursor-pointer"
            size="icon-xs"
          > <ArrowUpIcon />
           
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

    </div>
  )
}
