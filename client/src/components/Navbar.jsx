import React, { useContext, useEffect, useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { RiChatThreadLine } from "react-icons/ri";
import { TbComet } from "react-icons/tb";
import { AiOutlineAppstoreAdd } from "react-icons/ai";
import { CgFeed } from "react-icons/cg";
import Shuffle from '@/hooks/react-bits/Shuffle';
import { LoginForm } from './login-form';
import { RxCross2 } from "react-icons/rx";
import { UserContext } from '@/context/UserContext ';
import { SignupForm } from './signup-form';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const [isAuth,setisAuth] = useState(true)

  const {showform,setshowform} = useContext(UserContext)


  const handleform = ()=>{
      setshowform('login')
  }

  useEffect(()=>{},[showform])

  console.log("Form : ",showform)

  const navigate = useNavigate()

  return (
    <div className='flex bg-transparent items-center justify-center'>
    <nav className="z-50 top-2 fixed backdrop-blur-2xl bg-gradient-to-r from-white/5 to-white/0 border border-white/20 rounded-full shadow-2xl w-[95vw] md:w-4/5 xl:w-3/5">
      {/* Desktop Navbar */}
      <div className="px-6 py-2">
        <div className="flex justify-between items-center">
          {/* Left side: Brand/logo placeholder */}
          <button onClick={()=>navigate('/')} className="flex-shrink-0 cursor-pointer">
            <span className="text-white font-extrabold text-lg lg:text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">

<Shuffle
  text="eXWay"
  shuffleDirection="right"
  duration={0.35}
  animationMode="evenodd"
  shuffleTimes={1}
  ease="power3.out"
  stagger={0.03}
  threshold={0.1}
  triggerOnce={true}
  triggerOnHover={true}
  respectReducedMotion={true}
/>

            </span>
          </button>

          {/* Desktop Menu Links */}
          {isAuth ?
             <div className="hidden lg:flex items-center space-x-10">
            <Link
              to="/user/minds"
              className="text-white/90 hover:text-white font-medium text-sm tracking-wide transition-all duration-300 ease-in-out hover:underline underline-offset-8 decoration-2 decoration-white/50"
            >
              <span className='flex items-center justify-center gap-2'>
                <RiChatThreadLine size={20} />
                    <p>
                Minds
                    </p>
                </span>
            </Link>
            <Link
              to="/user/ai-chat"
              className="text-white/90 group hover:text-white font-medium text-sm tracking-wide transition-all duration-300 ease-in-out hover:underline underline-offset-8 decoration-2 decoration-white/50"
            >
              <span className='flex items-center justify-center gap-2'>
                <TbComet size={20} className='group-hover:animate-pulse'/>
                    <p>
                AI
                    </p>
                </span>
            </Link>
            
            <Link
              to="/user/news-feed"
              className="text-white/90 hover:text-white font-medium text-sm tracking-wide transition-all duration-300 ease-in-out hover:underline underline-offset-8 decoration-2 decoration-white/50"
            >
              <span className='flex items-center justify-center gap-2'>
                <CgFeed size={20}/>
                    <p>
                News Feed
                    </p>
                </span>
            </Link>
          </div>
             :
          <div className="hidden lg:flex items-center space-x-12">
            <a
              href="#faqs"
              className="text-white/90 hover:text-white font-medium text-sm tracking-wide transition-all duration-300 ease-in-out hover:underline underline-offset-8 decoration-2 decoration-white/50"
            >
              FAQs
            </a>
            <a
              href="#about"
              className="text-white/90 hover:text-white font-medium text-sm tracking-wide transition-all duration-300 ease-in-out hover:underline underline-offset-8 decoration-2 decoration-white/50"
            >
              About Us
            </a>
          </div>

        }

          {/* Desktop Signup Button */}
          <div className="hidden -mr-4 lg:block">
            <button onClick={handleform} className="relative bg-gradient-to-r from-white/5 cursor-pointer hover:from-white/5 hover:to-white/0 to-white/10 hover:scale-105 backdrop-blur-sm border border-white/30 px-6 py-2.5 rounded-full text-white font-semibold text-sm tracking-wider shadow-lg hover:shadow-2xl transition-all duration-300 ease-in-out active:scale-95 transform overflow-hidden group">
              <span className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out"></span>
              <span  className="relative">Login</span>
            </button>
          </div>

        </div>
      </div>

    </nav>

        {showform && (
          <>
          <div className='w-full dark flex items-center justify-center h-full fixed inset-0 bg-black-40 backdrop-blur-sm z-10'></div>
             <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="rounded-lg mt-10 lg:p-0 px-4 sm:mt-4 lg:mt-0 relative">
              <button
                onClick={() => setshowform("")}
                className="absolute cursor-pointer top-2 right-6 lg:right-3 text-red-500 hover:text-white"
              >
                <RxCross2 size={20}/>
              </button>
              {showform === 'login' && 
              <LoginForm />}
              { showform === 'signup' &&
              <SignupForm/>
            }
            </div>
          </div>
          </>
        )}

    </div>
  );
};

export default Navbar;