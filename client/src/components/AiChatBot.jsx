import { AppSidebar } from "@/components/app-sidebar"
import {FadeLoader } from 'react-spinners'
import parse from "html-react-parser";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { IoCopyOutline } from "react-icons/io5";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { AiInput } from "./AiInput"
import { IoMdDownload } from "react-icons/io";
import { MessageContext } from "@/context/MessagesContext"
import { useContext, useEffect, useRef, useState } from "react"
import { UserContext } from "@/context/UserContext "
import { FaSpellCheck } from "react-icons/fa6";
import { useParams } from "react-router-dom";

export default function AiChatBot() {


  
    const { messages,streamedText,msgloading,setmsgloading} = useContext(MessageContext)

    const { user, setUser,fileData,setFileData } = useContext(UserContext);

    const {grasp} = useParams()


    const messagesEndRef = useRef(null);


      useEffect(() => {
         if (messagesEndRef.current) {
    messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  }
  }, [messages]);

    const [copied, setCopied] = useState(false);

    const handleCopy = async (text_content)=>{

      try {

          const temp = document.createElement("div");
  temp.innerHTML = text_content;
  const text = temp.innerText || temp.textContent;

  await navigator.clipboard.writeText(text);

  setCopied(true)

  setTimeout(()=> setCopied(false),3000)

      } catch (error) {
        console.error("Copy failed:", error.message);
      }

    }


    const handleDownload = async(html) =>{

      try {

        const temp =  document.createElement("div")
        temp.innerHTML = html

        const img = temp.querySelector("img")

        if(!img){
          alert('No Image Found to Download')
          return
        }

        const ptag = temp.querySelector("p")
        const paragraph = ptag ? ptag.innerText.trim() : "image"
        const paragraphText = paragraph.replace(/\s+/g, "-")

        const response = await fetch(img.src)
        const blob = await response.blob()

        const blobUrl = URL.createObjectURL(blob)
      

        const link = document.createElement("a")
        link.href = blobUrl

        link.download = `${paragraphText}.png`

        document.body.appendChild(link)

        link.click();

        document.body.removeChild(link)
        URL.revokeObjectURL(blobUrl)

      } catch (error) {
        alert(error.message);
        return
      }

    }



    function formatTime(ts) {
  const date = new Date(ts);
  let hours = date.getHours(); // 0 - 23
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  hours = hours ? hours : 12; // handle 0 -> 12

  const minutesStr = minutes < 10 ? `0${minutes}` : minutes;

  return `${hours}:${minutesStr} ${ampm}`;
}

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-10 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{'eXWay AI ' + grasp.toUpperCase()}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div className="relative w-full h-full bg-zinc-900 rounded-br-md overflow-hidden">
  
    {
      messages.length > 0  ?   
  <div className="h-full overflow-y-auto scroll-smooth custom-scrollbar bg-transparent p-2 pb-40 md:pb-32">
   {messages.map((m, i) => {
  const mine = m.sender === user.id;
  const isLastMessage = i === messages.length - 1; // ✅ last message in the chat

  return (
    <div key={i}>
      {/* 💬 User or AI message */}
      <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
        <div
          className={`${mine
              ? "lg:max-w-[50%] max-w-[90%] md:max-w-[75%]"
              : "lg:max-w-[80%] max-w-[95%] md:max-w-[90%]"
            } group px-3 py-2 my-2 rounded-[18px] text-sm leading-5 shadow-sm ${
            mine
              ? "bg-zinc-800 text-zinc-200 rounded-br-2xl"
              : "bg-zinc-950 border-2 border-zinc-800 text-white rounded-xl"
          }`}
        >
          <div
            className={`ai-card ${
              grasp === "text-img"
                ? "max-w-[50%]"
                : "break-words max-w-[80%]"
            }`}
            dangerouslySetInnerHTML={{ __html: m.text }}
          />

          <div className="flex items-center justify-between mt-1 gap-16">
            <div className="text-[11px] font-bold text-zinc-400">
              {m.sender}
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className="text-[11px] text-zinc-500 text-right">
                {formatTime(m.ts)}
              </div>

              <div
                className="cursor-pointer lg:hidden group-hover:block transition-all ease-linear duration-300 animate-in"
                onClick={() => handleCopy(m.text)}
              >
                {copied ? (
                  <FaSpellCheck className="text-green-600" />
                ) : grasp === "text-img" && m.sender !== user.id ? (
                  <div className="flex items-center gap-2">
                    <IoCopyOutline
                      className="cursor-pointer"
                      onClick={() => handleCopy(m.text)}
                    />
                    <IoMdDownload
                      className="cursor-pointer"
                      onClick={() => handleDownload(m.text)}
                    />
                  </div>
                ) : (
                  <IoCopyOutline
                    className="cursor-pointer"
                    onClick={() => handleCopy(m.text)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 👇 Only show loader or streamed AI reply after the last user message */}
      {isLastMessage && !streamedText && msgloading && (
        <div className="flex justify-start">
          <div className="min-w-[60%] rounded-[18px] p-3 bg-zinc-900 border border-zinc-700">
            <div className="h-3 w-[30%] mb-2 rounded bg-zinc-700 animate-pulse"></div>
            <div className="h-3 w-[60%] mb-2 rounded bg-zinc-600 animate-pulse"></div>
            <div className="h-3 w-[40%] rounded bg-zinc-700 animate-pulse"></div>
          </div>
        </div>
      )}

      {isLastMessage && streamedText && (
        <div className="flex justify-start">
          <div className="max-w-[78%] px-3 py-2 my-2 rounded-[18px] text-sm leading-5 shadow-sm bg-zinc-950 border-2 border-zinc-800 text-white">
            {parse(streamedText)}
            <span className="animate-ping inline-block w-1 h-4 ml-1 bg-zinc-400 rounded"></span>
          </div>
        </div>
      )}
    </div>
  );
})}


  <div ref={messagesEndRef} />
  </div>
   : 
   <div className="w-full pb-10 h-full flex items-center justify-center">
    {grasp === 'text-img' && 

      <div className="relative flex flex-col-reverse xl:flex-row h-full items-center justify-center text-center xl:text-left xl:gap-16 px-6 sm:px-10 lg:px-16 mb-16 xl:mb-0 sm:py-8 lg:py-20 select-none overflow-hidden">

  {/* LEFT: Text Section */}
  <div className="flex flex-col items-center xl:items-start max-w-xl space-y-2 sm:space-y-4">
    <h1 className="font-extrabold text-xl md:text-3xl lg:text-6xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] via-[#a0a2f4] to-[#6366f1] leading-tight">
      Turn <span className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">Ideas</span> into  
      <br className="hidden sm:block" />
      <span className="text-transparent bg-clip-text bg-gradient-to-r text-zinc-200">
        Stunning Visuals
      </span>
    </h1>

    <p className="text-zinc-400 text-base sm:text-lg lg:text-xl font-medium leading-relaxed">
      Experience the magic of <span className="text-white font-semibold">AI creativity</span> —  
      just describe it, and watch it come alive.
    </p>

    <span className="text-white text-lg sm:text-xl lg:text-2xl font-bold animate-pulse mt-3">
      Just try once ✨
    </span>
  </div>

  {/* RIGHT: Floating 3D Icon */}
  <div className="relative flex items-center justify-center w-full sm:w-[260px] md:w-[320px] lg:w-[380px] xl:w-[420px] mb-2 xl:mb-0">
    <div className="absolute inset-0 blur-3xl bg-gradient-to-tr from-indigo-500/30 via-purple-500/20 to-pink-500/10 rounded-full opacity-50 xl:group-hover:opacity-80 transition-all duration-700"></div>

    <img
      src="/3dimg.png"
      alt="3D Icon"
      className="relative w-[180px] sm:w-[240px] md:w-[200px] lg:w-[300px] xl:w-[380px] transition-transform duration-700 ease-in-out xl:group-hover:scale-110 xl:group-hover:-rotate-3 drop-shadow-[0_0_50px_rgba(99,102,241,0.5)] animate-float"
    />
  </div>
</div>

    }
    
    {grasp === 'rag_bot' && 

        <div className="relative flex flex-col -mt-20 xl:flex-row items-center justify-between w-full px-6 sm:px-10 lg:px-20 py-4 lg:py-20 xl:py-28 overflow-hidden ">

  {/* Dynamic Indigo Glow Background */}
  <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.25),transparent_60%),radial-gradient(circle_at_80%_70%,rgba(129,140,248,0.15),transparent_50%)] blur-3xl"></div>

  {/* Left Section - Text */}
  <div className="flex flex-col items-center xl:items-start text-center xl:text-left max-w-2xl space-y-2 lg:space-y-6">
    <h1 className="text-3xl sm:text-3xl lg:text-6xl font-extrabold leading-tight tracking-tight">
      <span className="text-transparent gap-2 flex flex-wrap bg-clip-text bg-gradient-to-r from-indigo-400 items-center justify-center xl:items-start xl:justify-normal via-indigo-300 to-indigo-500 drop-shadow-[0_0_25px_rgba(99,102,241,0.3)]">
        Chat<p className="text-white bg-gradient-to-r bg-clip-text from-white via-white-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] to-white ml-2"> with Your</p> Documents
      </span>
    </h1>

    <p className="text-zinc-400 text-sm sm:text-sm lg:text-xl font-medium leading-relaxed max-w-xl">
      Upload a <span className="text-white font-semibold">PDF</span> or <span className="text-white font-semibold">DOCX</span> —  
      and let our <span className="text-indigo-400 font-semibold mr-1">AI-powered RAG engine</span> 
      understand it deeply to give <span className="text-white font-semibold">mature, context-aware answers</span>.
    </p>

  </div>

  {/* Right Section - 3D Floating Icons + Mock Chat */}
  <div className="relative mt-2 xl:mt-0 flex items-center justify-center w-full xl:w-[520px]">
    
    {/* Glowing gradient aura */}
    <div className="absolute inset-0 blur-3xl bg-gradient-to-tr from-indigo-600/30 via-indigo-400/20 to-indigo-300/10 rounded-full opacity-70 animate-pulse"></div>

    

    {/* Glassy Chat Card */}
    <div className="relative w-[340px] sm:w-[400px] lg:w-[440px] bg-zinc-900/40 backdrop-blur-2xl rounded-3xl border border-indigo-500/20 shadow-[0_0_40px_rgba(99,102,241,0.3)] p-6 space-y-2">
      <div className="text-left line-clamp-1 flex items-center text-sm text-zinc-400">
        <span>📄</span> 
          <span className="text-indigo-400 truncate wrap-break-word text-xs md:text-sm lg:text-xl font-semibold">{fileData ? fileData.name : 'Market_analysis.pdf'}</span>
      </div>
      <div className="bg-zinc-800/60 rounded-xl p-3 text-zinc-300 text-sm">
        “Summarize the top insights about consumer trends.”
      </div>
      <div className="bg-gradient-to-r from-indigo-500/30 to-indigo-400/20 border border-indigo-400/30 rounded-xl p-3 text-white text-sm">
        Sure — The report highlights a 34% .....
      </div>
    </div>
  </div>

  {/* Floating animation keyframes */}
  <style jsx>{`
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-15px) rotate(3deg); }
    }
  `}</style>
</div>


    }
    
    
    
    </div>

    }



  {/* Inner bottom fade overlay */}
  <div className="pointer-events-none absolute bottom-0 left-0 w-full h-24 bg-gradient-to-b from-transparent via-zinc-950/90 to-zinc-950"></div>
</div>


        <div className="bottom-0 absolute w-full px-2 md:p-0 rounded-bl-md md:rounded-bl-none rounded-br-md flex items-center justify-center">
        <AiInput/>
        </div>
        
      </SidebarInset>
    </SidebarProvider>
  )
}
