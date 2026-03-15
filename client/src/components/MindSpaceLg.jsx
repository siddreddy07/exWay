import { UserContext } from '@/context/UserContext '
import React, { use, useContext, useEffect, useRef, useState } from 'react'
import { GoDotFill } from "react-icons/go";
import { IoSearchOutline } from "react-icons/io5";
import { RxCross2 } from "react-icons/rx";
import { LuSendHorizontal } from "react-icons/lu";
import { MessageContext } from '@/context/MessagesContext';
import { useParams } from 'react-router-dom';

const MindSpaceLg = () => {



    const [searchbar,setsearchbar] = useState(false)

    const [input,setinput] = useState('')

    const [selecteduser,setselecteduser] = useState(null)

    const {messages,addMessage,getAllMessages} = useContext(MessageContext)

    const messagesEndRef = useRef(null);


    const {user,allusers,getAllUsers} = useContext(UserContext)

    const {grasp} = useParams()

    const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
};

    useEffect(()=>{

    getAllUsers()

    },[user])


        useEffect(()=>{
            getAllMessages(selecteduser?.roomId)
        },[selecteduser])


        useEffect(() => {
  scrollToBottom();
}, [messages]);



    console.log("Messages :",messages)

    console.log("SelectedUser : ",selecteduser)

    console.log("All Users : ",allusers)



  return (
    <div className='w-full bg-zinc-950 rounded-sm h-full border-2 flex items-center'>
        <div className='w-1/2 xl:w-3/8 border-r-2 border-zinc-700 h-full font-bold backdrop-blur-2xl flex items-start flex-col'>
            <div className={`backdrop-blur-lg bg-white/5 shadow-xl w-full px-2 flex items-center justify-between ${searchbar ? 'py-3' : 'py-4'}`}>
                {
                    searchbar ? <div className='w-full inset-0  flex transition-all duration-300 ease-in-out items-center gap-2'>
                        <input autoFocus type="text" className='px-4 py-1 rounded-sm border border-zinc-500 bg-transparent w-full'/>
                        <RxCross2 onClick={()=>setsearchbar(false)} className='hover:text-white cursor-pointer'/>
                    </div>
                    :
                <div className='w-full transition-all duration-300 ease-in-out flex items-center justify-between'>
                    <span>#MindSpace</span>
                    <span onClick={()=> setsearchbar(true)} className='rounded-full transition-all ease-in-out duration-300 cursor-pointer group hover:bg-zinc-600 p-1'><IoSearchOutline className='group-hover:text-white cursor-pointer'/></span>
                </div>
                }
            </div>
            <div className='w-full custom-scrollbar overflow-auto h-full p-2'>
                <div className='w-full cursor-pointer rounded-lg flex flex-col gap-1 items-start'>
                    {
                        allusers.map((u)=>(
                        <div key={u.user?.id} onClick={()=>setselecteduser(u)} className={`flex w-full p-2 rounded-lg hover:bg-zinc-800 ${selecteduser?.user.id === u.user?.id ? 'bg-zinc-800' : ''} items-center gap-2.5`}>
                                <span className='w-11 overflow-hidden rounded-full h-11 '><img src={`https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(u ? u.user?.name :'guest')}`} alt="username.jpg" srcset="" /></span>
                                <div className='flex flex-col items-start'>
                                    <p className='line-clamp-1 font-bold text-zinc-200'>{u.user.name || 'username'}</p>
                                    <p className='line-clamp-1 font-normal text-zinc-400'>{u.lastMessage.content || 'No new msg'}</p>
                                </div>
                        </div>
                        ))
                    }

                </div>
            </div>
        </div>
        {selecteduser ? 
        <div className='h-full relative w-full flex flex-col items-start'>
            <div className='px-2 py-2 w-full backdrop-blur-lg bg-white/5 shadow-lg flex font-semibold'>
                <div className='flex gap-2 items-center justify-center'>
                    <span className='w-8 rounded-full overflow-hidden h-8'><img src={`https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(selecteduser ? selecteduser?.user.name :'guest')}`} alt="guest.img" /></span>
                    <span className='flex items-start flex-col'>{selecteduser ? selecteduser?.user.name : 'Username'}
                    <div className='text-[10px] items-center flex gap-0.5'><GoDotFill className='text-green-600'/><p className='text-zinc-400'>{selecteduser ? (selecteduser.user.isOnline ? 'Online' : 'Offline' ) : 'Not selected'}</p> </div>
                    </span>
                </div>
            </div>
            
                <div className='w-full h-full bg-zinc-950 pb-16 overflow-y-scroll custom-scrollbar p-2'>
                            {messages ? messages
                                .filter(msg => msg.roomId === selecteduser.roomId)   
                                .map((msg,index)=>(
                                <div
    key={index}
    className={`flex ${msg.sender === user.id ? 'justify-end' : 'justify-start'} w-full`}
  >
    <div className="max-w-[60%] bg-zinc-800 text-white px-3 py-2 rounded-lg m-1">
      {msg.text}
    </div>
    <div ref={messagesEndRef} />
  </div>
                            ))
                            :
                            <div className='w-full h-full bg-zinc-950 flex items-center justify-center font-semibodl text-lg'>Start a New Message</div>
                        }

                </div>
            <div className='absolute mb-2 px-4 w-full flex items-center justify-between bottom-0'>
                    <div className='flex border max-h-24 py-0.5 bg-zinc-900 border-zinc-600 rounded-full items-center justify-between w-full'>
                <textarea onChange={(e)=>setinput(e.target.value)} value={input} rows={1} className='w-[92%] resize-none overflow-y-auto py-3 px-4 max-h-24 outline-none' />
                <button onClick={()=>addMessage(selecteduser.user.id,user.id,input,grasp.toLowerCase(),selecteduser.roomId)} className={`w-10 mr-1.5 ${input.trim() !== '' ? 'bg-blue-500 transition-all ease-in-out animate-in duration-300 cursor-pointer group' : 'bg-zinc-800 transition-all ease-in-out animate-in duration-300 opacity-40 cursor-not-allowed'} flex items-center justify-center h-10 rounded-full`}>
                    <LuSendHorizontal className='group-hover:text-white'/>
                </button>
                    </div>
            </div>
        </div>
        :
        <div className='w-full h-full flex items-center justify-center'>
            No Chat's Been There ..
        </div>
        }
    </div>
  )
}

export default MindSpaceLg