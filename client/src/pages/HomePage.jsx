import React from 'react'
import ClockWeatherCard from '../components/ClockWeatherCard'
import NewsFeed from '../components/NewsFeed'
import { useParams } from 'react-router-dom'
import AiChatBot from '@/components/AiChatBot'
import MindSpace from '@/screens/MindSpace'

const HomePage = () => {


  const {grasp} = useParams()

  return (
    <div className={`w-full h-full flex flex-col p-0 ${grasp === 'news-feed' ? 'xl:px-52 mt-20' : ''}`}>
       {
       grasp === 'news-feed' && 
        <div className=''>
        <div className='xl:w-full sticky z-20 -top-40 hidden xl:flex items-end justify-normal xl:h-32 overflow-hidden p-4'>

                <ClockWeatherCard/>

        </div>

        <div className='w-full py-2 px-2 md:px-20 xl:px-0 flex flex-col items-center justify-center'>

            <NewsFeed/>

        </div>
        </div>
      }

      {
        (grasp === 'ai-chat' || grasp === 'rag_bot' || grasp === 'text-img') && <div className='lg:mt-20 mt-16 lg:top-0 px-2 dark'><AiChatBot/></div>
      }

      {
        grasp === 'minds' && 
        <div className='lg:mt-20 fixed custom-scrollbar mt-16 lg:top-0 dark'>
          <MindSpace/>
        </div>
      }

    </div>
  )
}

export default HomePage