import React from "react";

const GlassCard = ({title,link,photo_url,published_datetime_utc,source_name}) => {
  return (
    <div className="relative w-full  max-w-[400px] sm:max-w-[450px] md:max-w-[500px] h-[280px] sm:h-[320px] md:h-[350px] rounded-lg overflow-hidden shadow-lg group transition-transform duration-500 mx-auto">

      {/* Background image */}
      <img
        src={photo_url}
        loading="lazy"
        alt="Scenic background"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Subtle dark overlay for contrast */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Glass overlay at bottom */}
      <div onClick={()=>{console.log("Clicked on Glass Card")}} className="absolute bottom-0 group  left-0 right-0 p-3 sm:p-4 md:p-2">
        <div className="bg-white/10 backdrop-blur-xl border-t border-white/20 rounded-t-2xl py-2 px-3 sm:py-3 sm:px-4">
          <h1 className="text-white/80 cursor-pointer text-sm hover:underline w-64 line-clamp-1 mb-1 sm:mb-2">
            {source_name}
          </h1>
          <p className="text-white hover:cursor-pointer hover:underline text-base sm:text-lg font-semibold md:text-lg leading-snug">
            {title}
          </p>
        </div>
      </div>
    </div>
  );
};

export default GlassCard;
