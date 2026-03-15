import React, { use, useEffect, useState } from 'react';
import GlassCard from './GlassCard';
import axios from 'axios';
import { LuClock7 } from "react-icons/lu"
import { LuDot } from "react-icons/lu";


 function timeAgo(dateString) {
  const now = new Date();
  const past = new Date(dateString);
  const diff = Math.floor((now - past) / 1000); // difference in seconds

  if (diff < 60) return `${diff} sec ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 31536000) return `${Math.floor(diff / 2592000)}mo ago`;
  return `${Math.floor(diff / 31536000)}y ago`;
}

const SmallCard = ({title,link,photo_url,published_datetime_utc,source_name}) => (
  <div className="h-32 backdrop-blur-4xl py-2 px-3 border flex flex-col items-center border-white/15 bg-transparent rounded-lg shadow-sm" >

    <div className='flex text-zinc-400 w-full items-start justify-between'>
      <div className='flex w-full justify-between gap-3'>
        <span className='flex hover:underline cursor-pointer hover:text-white/80 items-center justify-center'><LuDot /><h1 className='truncate line-clamp-1 text-xs'>{source_name}</h1></span>
        <span className='flex items-center justify-center gap-0.5 text-xs'><LuClock7 /><h1>{timeAgo(published_datetime_utc)}</h1></span>
      </div>
    </div>

    <div className='w-full mt-1 flex items-start gap-2 justify-between'>

          <div className='w-full h-full flex justify-normal items-start text-sm lg:text-md font-semibold '>
            <h1 className='line-clamp-3 lg:line-clamp-3'>{title}</h1>
          </div>
          <div className='w-40 h-20 rounded-lg overflow-hidden'>
            <img src={photo_url} loading="lazy" className='w-full object-cover h-full' alt="" />
          </div>
    </div>

  </div>
);

const NewsFeed = () => {
  const options = ["Top Headlines", "Technology", "Entertainment", "National", "Sports"];
  const [selectedOption, setSelectedOption] = useState("Top Headlines");

  const [articleitems,setarticleitems] = useState({}) 

  const [loading,setLoading] = useState(true)

  const smallCount = 4; // 4 small cards per big card

 const API_KEY = "5eec9e6060msha3863ecea367837p126da2jsn95b1f75936a0";
  const BASE_URL = "https://real-time-news-data.p.rapidapi.com";


 


  useEffect(()=>{

      const cached = localStorage.getItem(selectedOption)

      if(cached){
        setarticleitems(JSON.parse(cached))
        setLoading(false)
      }
      else{
        fetchNews()

      }

  },[selectedOption])

  const fetchNews = async()=>{
      try {

        let url = "";
        let params = {}
        setLoading(true)

        const Country_ID = await getUserCountryCode()

        if(selectedOption === "Top Headlines"){
          url = `${BASE_URL}/top-headlines`;
          params = {
            limit: "25",
            lang: "en",
          };
        }

        else {
  url = `${BASE_URL}/topic-headlines`;
  params = {
    topic: selectedOption.toUpperCase(),
    limit: "20",
    country: selectedOption === 'National' ? Country_ID : '',
    lang: "en",
  };
}

        const response = await axios.request({
          method: "GET",
          url,
          params,
          headers: {
            "x-rapidapi-key": API_KEY,
            "x-rapidapi-host": "real-time-news-data.p.rapidapi.com",
          },
        });

        setarticleitems(response.data.data || []);
        localStorage.setItem(`${selectedOption}`, JSON.stringify(response.data.data));
        setLoading(false)

      } catch (error) {
        console.error("Error fetching news:", err);
      }
    }


  

  // Build groups of big + small cards
  let feedElements = [];
  for (let i = 0; i < articleitems.length; ) {
    const groupItems = [];

    // Big card
    groupItems.push(
      <div key={`big-${articleitems[i]}`} className="flex-shrink-0 mt-1">
        <GlassCard {...articleitems[i]}/>
      </div>
    );
    i++;

    // Small cards
    const smallRow = [];
    for (let j = 0; j < smallCount && i < articleitems.length; j++, i++) {
      smallRow.push(
        <div key={`small-${articleitems[i]}`} className="flex-1">
          <SmallCard {...articleitems[i]}/>
        </div>
      );
    }

    // Wrap small cards in a row
    if (smallRow.length > 0) {
      groupItems.push(
        <div key={`small-row-${i}`} className="flex gap-2 px-2 flex-col mt-2">
          {smallRow}
        </div>
      );
    }

    // Wrap the group in a container div
    feedElements.push(
      <div key={`group-${i}`} className="flex flex-col gap-2">
        {groupItems}
      </div>
    );
  }

  async function getUserCountryCode() {
  try {
    const response = await axios.get("https://ipapi.co/json/");
    console.log("Country COde : ",response.data.country)
    return response.data.country; // e.g. "US", "IN", "GB"
  } catch (error) {
    console.error("Error getting country:", error);
    return "IN"; // fallback default
  }
}


  return (
    <div className="flex lg:flex-row flex-col gap-4 w-full min-h-screen">
      {/* Sidebar */}
      <div className="sticky top-18 lg:top-24 bg-white/5 w-full overflow-x-auto lg:w-[250px] lg:h-[250px] px-2 lg:p-2
        backdrop-blur-2xl border xl:ml-4 border-white/10 rounded-lg flex lg:flex-col flex-nowrap
        justify-evenly xl:justify-normal gap-2 py-2 xl:p-2 shadow-lg xl:top-22 scrollbar-hide">
        {options.map((option, index) => (
          <h1
            key={index}
            onClick={() => setSelectedOption(option)}
            className={`hover:bg-white/15 rounded-lg py-1 px-4 md:px-4 xl:p-2
              hover:text-white cursor-pointer whitespace-nowrap
              ${
                selectedOption === option
                  ? 'text-white transition-all ease-in-out duration-300 bg-white/15'
                  : 'text-white/50'
              }`}
          >
            {option}
          </h1>
        ))}
      </div>

      {/* Main feed */}
      <div className="w-full sticky top-32 md:top-32 lg:top-24 flex flex-row bg-white/5 gap-4 p-2
        backdrop-blur-2xl border border-white/10 rounded-lg h-[80vh] md:h-[75vh] items-start justify-evenly lg:h-[88vh]">

        {/* Scrollable feed */}
        <div className="flex flex-col gap-4 w-full max-w-[520px] h-full overflow-y-auto scrollbar-hide scroll-smooth">
          {loading ? 
          <div className='w-full px-2 animate-pulse duration-400 ease-in-out transition-all gap-2 h-full flex flex-col items-center'>

                  <div className='w-full h-74 animate-pulse transition-colors ease-linear duration-200 rounded-md bg-white/5'></div>
                  <div className='w-full h-24 animate-pulse transition-colors ease-linear duration-200 rounded-md bg-white/5'></div>
                  <div className='w-full h-24 animate-pulse transition-colors ease-linear duration-200 rounded-md bg-white/5'></div>
                  <div className='w-full h-24 animate-pulse transition-colors ease-linear duration-200 rounded-md bg-white/5'></div>

          </div>
            
            : <div className='w-full h-full'>{feedElements}</div>}
        </div>

        {/* Sources panel */}
        <div className="rounded-lg bg-transparent p-2 w-1/2 h-64 hidden lg:flex flex-col items-center border border-white/10 justify-start">
          <span className="text-xl font-semibold">Sources</span>
          <div className="w-full border border-b-2 rounded-full text-white/10"></div>
        </div>

      </div>
    </div>
  );
};

export default NewsFeed;
