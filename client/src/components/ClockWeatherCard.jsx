import React, { useEffect, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import { AiOutlineCloudSync } from "react-icons/ai";
import { fetchWeatherApi } from "openmeteo";
import {
  WiDaySunny,
  WiCloudy,
  WiRain,
  WiSnow,
  WiThunderstorm,
  WiFog,
} from "react-icons/wi";

const ClockWeatherCard = () => {
  const [time, setTime] = useState(new Date());
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState({ lat: null, lon: null });
  const [loading, setLoading] = useState(false);
  const [isXL, setIsXL] = useState(window.innerWidth >= 1280);

  // Update isXL on resize
  useEffect(() => {
    const handleResize = () => setIsXL(window.innerWidth >= 1280);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Live time update
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Weather fetch for XL screens
  useEffect(() => {
    if (!isXL) return;

    let intervalId;

    const getWeather = async (coords) => {
      if (!coords.lat || !coords.lon) return;
      setLoading(true);
      try {
        const url = "https://api.open-meteo.com/v1/forecast";
        const params = {
          latitude: coords.lat,
          longitude: coords.lon,
          current: ["temperature_2m", "weathercode", "relative_humidity_2m", "windspeed_10m"],
        };

        const responses = await fetchWeatherApi(url, params);
        const response = responses[0]; // only one location
        const current = response.current();
        const utcOffset = response.utcOffsetSeconds();

        if (current) {
          setWeather({
            temperature: current.variables(0).value(),
            weathercode: current.variables(1).value(),
            humidity: current.variables(2).value(),
            windspeed: current.variables(3).value(),
          });
        }
      } catch (err) {
        console.error("Open-Meteo fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setLocation(coords);
          getWeather(coords); // initial fetch

          intervalId = setInterval(() => getWeather(coords), 30 * 60 * 1000); // every 30 min
        },
        (err) => console.error("Geolocation error:", err)
      );
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isXL]);

  // Manual refresh
  const handleRefresh = () => {
    if (isXL && location.lat && location.lon) {
      const getWeather = async (coords) => {
        setLoading(true);
        try {
          const url = "https://api.open-meteo.com/v1/forecast";
          const params = {
            latitude: coords.lat,
            longitude: coords.lon,
            current: ["temperature_2m", "weathercode", "relative_humidity_2m", "windspeed_10m"],
          };
          const responses = await fetchWeatherApi(url, params);
          const response = responses[0];
          const current = response.current();
          if (current) {
            setWeather({
              temperature: current.variables(0).value(),
              weathercode: current.variables(1).value(),
              humidity: current.variables(2).value(),
              windspeed: current.variables(3).value(),
            });
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };

      getWeather(location);
    }
  };

  // Map Open-Meteo weather codes to icons
  const getWeatherIcon = (code) => {
    if ([0, 1].includes(code)) return <WiDaySunny size={60} />;
    if ([2, 3].includes(code)) return <WiCloudy size={60} />;
    if ([45, 48].includes(code)) return <WiFog size={60} />;
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return <WiRain size={60} />;
    if ([71, 73, 75].includes(code)) return <WiSnow size={60} />;
    if ([95, 99].includes(code)) return <WiThunderstorm size={60} />;
    return <WiDaySunny size={60} />;
  };

  const formattedTime = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const formattedDate = time.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <div className="flex items-center relative">
      <div className="relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl py-2 px-6 w-[380px] h-[100px] flex flex-row gap-4 items-center shadow-lg">
        {/* Time section */}
        <div className="flex flex-col justify-center gap-1">
          <p className="text-white text-lg font-mono">{formattedTime}</p>
          <p className="text-white/60 text-sm">{formattedDate}</p>
          <p className="text-white/50 text-sm">{timeZone}</p>
        </div>

        {/* Weather section */}
        {isXL && (
          <>
            <div className="w-px h-full bg-white/20"></div>
            {weather && !loading ? (
              <div className="flex flex-row items-center -ml-4 gap-2">
                {getWeatherIcon(weather.weathercode)}
                <div className="flex flex-col gap-1">
                  <p className="text-white font-bold text-lg">{weather.temperature.toFixed(1)}°C</p>
                  <p className="text-white/70 text-sm">Humidity: {weather.humidity}%</p>
                  <p className="text-white/70 text-sm">Wind: {weather.windspeed.toFixed(2)} m/s</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center text-zinc-500 animate-pulse justify-center gap-2">
                <AiOutlineCloudSync size={40} />
                <span className="flex-col items-center">
                  <h1>Loading Current</h1>
                  <h1>Weather Data</h1>
                </span>
              </div>
            )}
          </>
        )}

        {/* Refresh button */}
        {isXL && (
          <FiRefreshCw
            className="absolute top-3 right-6 text-white/70 cursor-pointer hover:text-white transition-all duration-300"
            size={20}
            onClick={handleRefresh}
          />
        )}
      </div>
    </div>
  );
};

export default ClockWeatherCard;
