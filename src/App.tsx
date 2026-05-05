/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets, Loader2, AlertCircle, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WeatherData {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    description: string;
    icon: string;
    main: string;
  }>;
  wind: {
    speed: number;
  };
  name: string;
}

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/weather')
      .then(res => res.json().then(data => {
        if (!res.ok) {
          throw new Error(data.error || 'שגיאה בטעינת הנתונים');
        }
        return data;
      }))
      .then(data => {
        setWeather(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const getWeatherIcon = (mainCondition: string) => {
    switch (mainCondition.toLowerCase()) {
      case 'clear': return <Sun className="w-24 h-24 text-yellow-400" />;
      case 'clouds': return <Cloud className="w-24 h-24 text-gray-400" />;
      case 'rain':
      case 'drizzle': return <CloudRain className="w-24 h-24 text-blue-400" />;
      default: return <Sun className="w-24 h-24 text-yellow-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-2">
            <MapPin className="text-blue-500" />
            מזג אוויר בירושלים
          </h1>
          <p className="text-slate-500 mt-2">מעודכן בזמן אמת מ-OpenWeather</p>
        </div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center bg-white rounded-3xl p-10 shadow-xl shadow-slate-200/50"
            >
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
              <p className="text-slate-600 font-medium">טוען נתונים...</p>
            </motion.div>
          )}

          {error && (
            <motion.div 
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-100 rounded-3xl p-8 text-center text-red-600 shadow-xl shadow-red-100/50"
            >
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
              <p className="font-semibold">{error}</p>
              {error.includes('מפתח') && (
                <p className="text-sm mt-3 text-red-500/80">
                  יש להגדיר את המשתנה OPENWEATHER_API_KEY בחלונית הסודות (Secrets) של הפרויקט.
                </p>
              )}
            </motion.div>
          )}

          {weather && !loading && !error && (
            <motion.div 
              key="weather"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 relative overflow-hidden"
            >
              {/* Decorative background circle */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-50 rounded-full blur-3xl opacity-50" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-yellow-50 rounded-full blur-3xl opacity-50" />
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="mb-6">
                  {getWeatherIcon(weather.weather[0]?.main || 'Clear')}
                </div>
                
                <h2 className="text-6xl font-bold text-slate-800 tracking-tighter mb-2">
                  {Math.round(weather.main.temp)}°
                </h2>
                
                <p className="text-xl text-slate-500 capitalize mb-8 font-medium">
                  {weather.weather[0]?.description}
                </p>

                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center border border-slate-100">
                    <Droplets className="w-6 h-6 text-blue-400 mb-2" />
                    <span className="text-sm text-slate-500 mb-1">לחות</span>
                    <span className="font-semibold text-slate-700">{weather.main.humidity}%</span>
                  </div>
                  
                  <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center justify-center border border-slate-100">
                    <Wind className="w-6 h-6 text-slate-400 mb-2" />
                    <span className="text-sm text-slate-500 mb-1">רוח</span>
                    <span className="font-semibold text-slate-700">{weather.wind.speed} קמ"ש</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
