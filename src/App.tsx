import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  MapPin, 
  Wind, 
  Droplets, 
  Sun, 
  Moon, 
  AlertTriangle, 
  RefreshCw, 
  Compass, 
  Thermometer, 
  CloudRain, 
  Clock, 
  Calendar, 
  Check, 
  ExternalLink,
  ShieldAlert,
  HelpCircle,
  TrendingUp,
  Flame,
  ChevronRight,
  Info,
  Activity,
  Luggage,
  Sparkles
} from 'lucide-react';
import { WeatherData } from './types';
import { POPULAR_CITIES, REGION_LABELS, RegionCategory, CityConfig } from './data/cities';
import { 
  getWeatherIcon, 
  getThemeByCondition, 
  getAqiDetail, 
  getKoreanDayOfWeek, 
  formatKoreanDate,
  getActivityRecommendation,
  ThemeConfig
} from './utils/weatherUtils';
import { generateMockWeatherData } from './utils/mockWeatherData';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCity, setActiveCity] = useState('서울');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [keyMissing, setKeyMissing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<RegionCategory>('capital');
  const [searchFocus, setSearchFocus] = useState(false);
  
  // Interactive selected hour index
  const [selectedHourIndex, setSelectedHourIndex] = useState<number>(0);
  
  // Refresh functionality triggers
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>('');

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Fetch weather data when activeCity, demoMode or refreshTrigger changes
  useEffect(() => {
    const fetchWeather = async () => {
      if (refreshTrigger > 0) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      if (isDemoMode) {
        // Generate high quality simulated data in demo mode
        setTimeout(() => {
          try {
            const data = generateMockWeatherData(activeCity);
            setWeatherData(data);
            setSelectedHourIndex(0); // reset selected hour
            setKeyMissing(false);
            setLoading(false);
            setIsRefreshing(false);
            const now = new Date();
            setLastRefreshedAt(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
          } catch (err) {
            setError('데모 데이터를 생성하는 데 실패했습니다.');
            setLoading(false);
            setIsRefreshing(false);
          }
        }, 600); // realistic network delay
        return;
      }

      try {
        const response = await fetch(`/api/weather?city=${encodeURIComponent(activeCity)}`);
        
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          
          if (errData.error === 'API_KEY_MISSING') {
            setKeyMissing(true);
            setIsDemoMode(true); // Automatically turn on Demo Mode to make the app interactive!
            const fallbackData = generateMockWeatherData(activeCity);
            setWeatherData(fallbackData);
            setLoading(false);
            setIsRefreshing(false);
            return;
          }
          
          throw new Error(errData.message || '날씨 데이터를 가져오는 중 오류가 발생했습니다.');
        }

        const data: WeatherData = await response.json();
        setWeatherData(data);
        setSelectedHourIndex(0); // reset selected hour
        setKeyMissing(false);
        const now = new Date();
        setLastRefreshedAt(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
      } catch (err: any) {
        console.error(err);
        setError(err.message || '날씨 정보를 가져오지 못했습니다. 도시 이름을 확인해 주세요.');
        // If fetch fails, we don't automatically override weatherData to let user see old data
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    };

    fetchWeather();
  }, [activeCity, isDemoMode, refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveCity(searchQuery.trim());
      setSearchQuery('');
    }
  };

  const selectCity = (city: CityConfig) => {
    setActiveCity(city.nameKo);
  };

  // Get active theme based on weather condition & daytime
  const theme: ThemeConfig = weatherData 
    ? getThemeByCondition(weatherData.current.condition.code, weatherData.current.is_day === 1)
    : getThemeByCondition(1000, true);

  const LucideWeatherIcon = weatherData
    ? getWeatherIcon(weatherData.current.condition.code, weatherData.current.is_day === 1)
    : Sun;

  // Filter hourly weather to show next 12 hours starting near the current hour
  const getUpcomingHours = () => {
    if (!weatherData) return [];
    
    const todayForecast = weatherData.forecast.forecastday[0];
    const tomorrowForecast = weatherData.forecast.forecastday[1];
    
    const currentEpoch = weatherData.location.localtime_epoch;
    
    // Combine hours from today and tomorrow
    const allHours = [...todayForecast.hour, ...(tomorrowForecast ? tomorrowForecast.hour : [])];
    
    // Filter to only future hours (or starting from 1 hour ago) and limit to 12 items
    const upcoming = allHours.filter(h => h.time_epoch >= currentEpoch - 3600);
    return upcoming.slice(0, 12);
  };

  const upcomingHours = getUpcomingHours();
  const filteredPopularCities = POPULAR_CITIES.filter(city => city.category === activeCategory);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.gradient} transition-colors duration-1000 flex flex-col ${theme.textColor} selection:bg-indigo-500/30 selection:text-indigo-900 overflow-x-hidden pb-12`}>
      {/* Dynamic particles or clouds representation based on weather */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-40">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '12s' }}></div>
      </div>

      <div className="relative z-10 max-w-5xl w-full mx-auto px-4 pt-8 md:pt-12 flex-grow flex flex-col gap-6">
        
        {/* Header Section */}
        <header id="header-section" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 15, scale: 1.05 }}
              className={`p-2.5 rounded-2xl ${theme.cardBg} shadow-sm backdrop-blur-md flex items-center justify-center`}
            >
              <Sun className="w-8 h-8 text-amber-500 animate-spin-slow" />
            </motion.div>
            <div>
              <h1 id="app-title" className="text-2xl font-bold tracking-tight md:text-3xl font-sans">
                오늘의 날씨 <span className="text-indigo-500 font-light font-mono text-sm tracking-wider ml-1">WeatherApp</span>
              </h1>
              <p className="text-xs opacity-75 mt-0.5">WeatherAPI 기반 실시간 기상 예보</p>
            </div>
          </div>

          {/* Demo Mode Toggle Badge */}
          <div className="flex items-center gap-2">
            {keyMissing && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-500 border border-amber-500/20 backdrop-blur-sm shadow-sm animate-pulse">
                <Info className="w-3.5 h-3.5" />
                <span>API Key 미설정 (데모 자동 적용)</span>
              </div>
            )}
            
            <button
              onClick={() => setIsDemoMode(!isDemoMode)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                isDemoMode 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                  : 'bg-slate-200/60 text-slate-700 hover:bg-slate-300/60 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700/60'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? 'bg-emerald-400 animate-ping' : 'bg-slate-400'}`}></span>
              {isDemoMode ? '체험(데모) 모드 활성화됨' : '실시간 모드로 전환'}
            </button>
          </div>
        </header>

        {/* Search & Location Bar */}
        <section id="search-section" className="flex flex-col gap-4">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <div className={`absolute left-4 transition-colors duration-200 ${searchFocus ? theme.accentColor : 'text-slate-400'}`}>
              <Search className="w-5 h-5" />
            </div>
            <input
              id="city-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocus(true)}
              onBlur={() => setSearchFocus(false)}
              placeholder="도시 이름을 검색하세요 (예: 서울, 제주, New York...)"
              className={`w-full pl-12 pr-28 py-3.5 bg-white/70 dark:bg-slate-950/60 border rounded-2xl text-sm font-medium outline-none backdrop-blur-md shadow-sm transition-all placeholder:text-slate-400 ${
                searchFocus 
                  ? 'border-indigo-500 shadow-md ring-2 ring-indigo-500/20' 
                  : 'border-slate-200 dark:border-slate-800'
              } ${theme.textColor}`}
            />
            <button
              id="search-btn"
              type="submit"
              className="absolute right-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
            >
              검색하기
            </button>
          </form>

          {/* Popular Cities Tab & Quick Selector */}
          <div className={`p-4 rounded-2xl ${theme.cardBg} backdrop-blur-md border shadow-sm`}>
            <div className="flex flex-col gap-2.5 border-b border-slate-200/40 pb-2.5 mb-3">
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">상세 행정구역 / 지역별 선택</span>
              
              <div className="flex flex-wrap gap-x-3.5 gap-y-2">
                {Object.entries(REGION_LABELS).map(([key, label]) => {
                  const isSelected = activeCategory === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveCategory(key as RegionCategory)}
                      className={`text-xs font-semibold tracking-wide pb-1 transition-all relative cursor-pointer ${
                        isSelected ? 'text-indigo-500 font-bold' : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      {label}
                      {isSelected && (
                        <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <AnimatePresence mode="popLayout">
                {filteredPopularCities.map((city) => {
                  const isCurrent = activeCity === city.nameKo || activeCity === city.nameEn;
                  return (
                    <motion.button
                      key={city.nameKo}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => selectCity(city)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
                        isCurrent 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                          : 'bg-white/40 border-slate-200/40 hover:bg-white/80 dark:bg-slate-900/30 dark:border-slate-800/50 dark:hover:bg-slate-900/60'
                      }`}
                    >
                      <MapPin className={`w-3 h-3 ${isCurrent ? 'text-white' : 'opacity-60'}`} />
                      <span>{city.nameKo}</span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* API KEY CONFIGURATION GUIDE (When API key is missing and they don't want fallback or want guidance) */}
        {keyMissing && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 backdrop-blur-md shadow-sm flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/20 rounded-xl text-amber-500 mt-0.5">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-amber-500">실시간 날씨 검색을 위한 WEATHER_API_KEY 설정이 필요합니다.</h3>
                <p className="text-xs opacity-90 mt-1 leading-relaxed">
                  현재 AI Studio Secrets에 <code className="px-1 py-0.5 rounded bg-slate-900/20 dark:bg-slate-900/60 font-mono">WEATHER_API_KEY</code>가 설정되지 않아, 아름답게 가공된 <strong>시뮬레이션 체험 모드(Demo Mode)</strong>로 작동 중입니다.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5 text-xs">
              <div className="p-3.5 rounded-xl bg-black/5 dark:bg-slate-900/40 border border-slate-200/10 flex flex-col gap-1.5">
                <span className="font-bold flex items-center gap-1 text-indigo-500">
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px]">1</span>
                  WeatherAPI 키 발급받기
                </span>
                <p className="opacity-80">
                  <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-1 hover:text-indigo-500">
                    WeatherAPI 홈페이지 <ExternalLink className="w-3 h-3" />
                  </a>
                  에서 회원가입 후 무료로 제공되는 API 키를 복사하세요.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-black/5 dark:bg-slate-900/40 border border-slate-200/10 flex flex-col gap-1.5">
                <span className="font-bold flex items-center gap-1 text-indigo-500">
                  <span className="flex items-center justify-center w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px]">2</span>
                  AI Studio Secrets에 등록
                </span>
                <p className="opacity-80">
                  화면 왼쪽의 <strong>Secrets 패널</strong>에 변수 이름 <code className="font-mono bg-indigo-500/10 text-indigo-500 px-1 py-0.5 rounded">WEATHER_API_KEY</code>로 값을 붙여넣어 완료하세요!
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-sm font-medium opacity-75 animate-pulse">실시간 기상 정보를 가져오는 중...</p>
          </div>
        )}

        {/* Error message */}
        {error && !loading && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/20 text-rose-500 flex items-center gap-3 shadow-sm"
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-bold">오류가 발생했습니다</p>
              <p className="opacity-90 mt-0.5">{error}</p>
            </div>
            <button 
              onClick={() => setActiveCity(activeCity)}
              className="ml-auto text-xs font-semibold px-3 py-1.5 bg-rose-500/10 rounded-xl hover:bg-rose-500/25 border border-rose-500/20 transition-colors"
            >
              다시 시도
            </button>
          </motion.div>
        )}

        {/* Main Weather Information Display */}
        {!loading && weatherData && (
          <motion.main 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            
            {/* Top Row Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Main Weather Hero Card */}
              <div className={`md:col-span-2 p-6 rounded-3xl ${theme.cardBg} border shadow-md backdrop-blur-md relative overflow-hidden flex flex-col justify-between min-h-[300px]`}>
                
                {/* Background Glow based on condition */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-indigo-500/10 to-pink-500/10 rounded-full blur-2xl pointer-events-none"></div>

                {/* Location & Time Info */}
                <div className="flex justify-between items-start z-10">
                  <div className="flex items-start gap-2.5">
                    <MapPin className={`w-5 h-5 mt-1 ${theme.accentColor}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl md:text-2xl font-bold tracking-tight">{weatherData.location.name}</h2>
                        <button 
                          onClick={handleRefresh} 
                          disabled={isRefreshing}
                          className="p-1.5 rounded-xl bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 transition-all flex items-center justify-center cursor-pointer disabled:opacity-50"
                          title="날씨 데이터 새로고침"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-500' : 'opacity-75 hover:opacity-100'}`} />
                        </button>
                      </div>
                      <p className="text-xs opacity-60 mt-0.5">{weatherData.location.region ? `${weatherData.location.region}, ` : ''}{weatherData.location.country}</p>
                    </div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 opacity-75">
                      {weatherData.location.localtime.split(' ')[1]} 기준
                    </span>
                    <span className="text-[9px] opacity-50 mt-1">
                      {lastRefreshedAt ? `방금 전 (${lastRefreshedAt}) 업데이트됨` : `마지막 업데이트: ${weatherData.current.last_updated || weatherData.location.localtime}`}
                    </span>
                  </div>
                </div>

                {/* Temperature & Large Icon */}
                <div className="flex items-center justify-between my-6 z-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-6xl md:text-7xl font-extrabold tracking-tighter select-none font-sans">
                      {Math.round(weatherData.current.temp_c)}
                    </span>
                    <span className="text-3xl font-light opacity-80 select-none">°C</span>
                    
                    <div className="ml-3 flex flex-col text-xs opacity-85">
                      <span className="font-semibold text-indigo-500">체감 {Math.round(weatherData.current.feelslike_c)}°C</span>
                      <span className="opacity-75">최저 {Math.round(weatherData.forecast.forecastday[0].day.mintemp_c)}° / 최고 {Math.round(weatherData.forecast.forecastday[0].day.maxtemp_c)}°</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center">
                    <motion.div
                      animate={{ y: [0, -4, 0] }}
                      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                      className="drop-shadow-[0_8px_16px_rgba(0,0,0,0.15)]"
                    >
                      <LucideWeatherIcon className={`w-20 h-20 md:w-24 md:h-24 ${theme.accentColor}`} />
                    </motion.div>
                    <span className="text-sm font-semibold tracking-wide mt-1.5">{weatherData.current.condition.text}</span>
                  </div>
                </div>

                {/* Short Summary Banner */}
                <div className="p-3 rounded-2xl bg-white/30 dark:bg-slate-950/30 backdrop-blur-sm border border-white/20 dark:border-slate-800/20 text-xs font-medium z-10 flex items-center gap-2">
                  <Info className="w-4.5 h-4.5 text-indigo-500 flex-shrink-0" />
                  <p className="opacity-90 leading-relaxed">
                    오늘 강수 확률은 <span className="font-bold text-indigo-500">{weatherData.forecast.forecastday[0].day.daily_chance_of_rain}%</span>이며, 
                    바람은 평균 <span className="font-bold text-indigo-500">{weatherData.current.wind_kph} km/h</span> 속도로 {weatherData.current.wind_dir} 방향에서 붑니다.
                  </p>
                </div>

              </div>

              {/* Air Quality (AQI) & UV Card */}
              <div className={`p-6 rounded-3xl ${theme.cardBg} border shadow-md backdrop-blur-md flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200/40 pb-2.5 mb-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider opacity-75">대기질 및 기상 안전</h3>
                    <HelpCircle className="w-3.5 h-3.5 opacity-50" />
                  </div>

                  {weatherData.current.air_quality ? (
                    (() => {
                      const epaIndex = weatherData.current.air_quality['us-epa-index'] || 1;
                      const aqi = getAqiDetail(epaIndex);
                      return (
                        <div className="flex flex-col gap-4">
                          {/* AQI Status Bar */}
                          <div>
                            <div className="flex justify-between items-baseline mb-1">
                              <span className="text-xs opacity-60">미세먼지 지수 (AQI)</span>
                              <span className={`text-sm font-bold ${aqi.textColor}`}>{aqi.label}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
                              {Array.from({ length: 6 }).map((_, i) => (
                                <div 
                                  key={i} 
                                  className={`h-full flex-1 transition-opacity ${
                                    i + 1 === epaIndex ? `${aqi.color} opacity-100` : 'bg-slate-300 dark:bg-slate-700 opacity-30'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* PM stats */}
                          <div className="grid grid-cols-2 gap-3.5">
                            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200/5 flex flex-col">
                              <span className="text-[10px] opacity-60">초미세먼지 (PM2.5)</span>
                              <span className="text-sm font-bold font-mono mt-0.5">{Math.round(weatherData.current.air_quality.pm2_5 || 0)} <span className="text-[10px] font-normal opacity-60">㎍/㎥</span></span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-slate-200/5 flex flex-col">
                              <span className="text-[10px] opacity-60">미세먼지 (PM10)</span>
                              <span className="text-sm font-bold font-mono mt-0.5">{Math.round(weatherData.current.air_quality.pm10 || 0)} <span className="text-[10px] font-normal opacity-60">㎍/㎥</span></span>
                            </div>
                          </div>

                          <p className="text-[11px] opacity-75 leading-relaxed">{aqi.desc}</p>
                        </div>
                      );
                    })()
                  ) : (
                    <p className="text-xs opacity-60 py-6 text-center">대기질 정보가 제공되지 않는 지역입니다.</p>
                  )}
                </div>

                {/* UV and Sun info */}
                <div className="border-t border-slate-200/40 pt-4 mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sun className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="text-[10px] opacity-60">자외선 지수</p>
                      <p className="text-xs font-bold">
                        {weatherData.current.uv} ({
                          weatherData.current.uv <= 2 ? '낮음' :
                          weatherData.current.uv <= 5 ? '보통' :
                          weatherData.current.uv <= 7 ? '높음' : '매우높음'
                        })
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Wind className="w-5 h-5 text-sky-400" />
                    <div>
                      <p className="text-[10px] opacity-60">습도</p>
                      <p className="text-xs font-bold">{weatherData.current.humidity}%</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Daily Activity Recommendation Card */}
            {(() => {
              const code = weatherData.current.condition.code;
              const temp = weatherData.current.temp_c;
              const rainChance = weatherData.forecast.forecastday[0].day.daily_chance_of_rain;
              const epaIndex = weatherData.current.air_quality?.['us-epa-index'] || 1;
              const recommendation = getActivityRecommendation(code, temp, rainChance, epaIndex);
              
              // Determine Suitability level
              let suitability = '좋음';
              let suitabilityColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
              let recommendedPlace = '동네 산책로, 공원 벤치';
              let prepItem = '가벼운 옷차림 👟';
              
              if (epaIndex >= 4 || [1087, 1276].includes(code)) {
                suitability = '실내 권장 (나쁨)';
                suitabilityColor = 'text-rose-500 bg-rose-500/10 border-rose-500/20';
                recommendedPlace = '대형 복합쇼핑몰, 아늑한 영화관, 홈 카페';
                prepItem = '황사 보건용 마스크 😷';
              } else if (rainChance >= 70 || [1189, 1195, 1243].includes(code)) {
                suitability = '실내 권장 (비)';
                suitabilityColor = 'text-blue-500 bg-blue-500/10 border-blue-500/20';
                recommendedPlace = '실내 미술관, 북카페, 스파 및 온천';
                prepItem = '튼튼한 3단 우산 또는 레인코트 ☔';
              } else if (temp >= 30) {
                suitability = '실내 권장 (폭염)';
                suitabilityColor = 'text-amber-500 bg-amber-500/10 border-amber-500/20';
                recommendedPlace = '에어컨 완비 실내 놀이터, 시원한 계곡';
                prepItem = '자외선 차단제, 휴대용 선풍기, 얼음물 🥤';
              } else if (temp <= 3) {
                suitability = '실내 권장 (한파)';
                suitabilityColor = 'text-sky-500 bg-sky-500/10 border-sky-500/20';
                recommendedPlace = '뜨끈한 국밥 맛집, 실내 온실 식물원';
                prepItem = '방한 목도리, 패딩 조끼, 핫팩 🧣';
              } else if (temp >= 18 && temp <= 25 && rainChance < 30) {
                suitability = '야외 최적 (최고)';
                suitabilityColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
                recommendedPlace = '한강 잔디밭, 자전거 도로, 야외 테라스 카페';
                prepItem = '피크닉 돗자리, 카메라 📸';
              } else {
                suitability = '야외 보통';
                suitabilityColor = 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20';
                recommendedPlace = '가벼운 조깅 코스, 근교 드라이브 길';
                prepItem = '간절기 외투 🧥';
              }

              return (
                <motion.div 
                  whileHover={{ y: -2 }}
                  className={`p-6 rounded-3xl ${theme.cardBg} border shadow-md backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden`}
                >
                  <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-500 mt-1 flex-shrink-0">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold uppercase tracking-wider opacity-75">하루 활동 종합 가이드</h3>
                        <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${suitabilityColor}`}>
                          활동 지수: {suitability}
                        </span>
                      </div>
                      <p className="text-sm font-semibold leading-relaxed text-indigo-600 dark:text-indigo-400">
                        "{recommendation}"
                      </p>
                    </div>
                  </div>
                  
                  {/* Additional activity recommendations breakdown */}
                  <div className="w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-200/40 pt-4 md:pt-0 md:pl-6 flex flex-col gap-2.5 text-xs min-w-[220px]">
                    <div className="flex justify-between items-center">
                      <span className="opacity-60 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> 추천 장소</span>
                      <span className="font-bold text-right truncate max-w-[150px]" title={recommendedPlace}>{recommendedPlace}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="opacity-60 flex items-center gap-1"><Luggage className="w-3.5 h-3.5" /> 추천 준비물</span>
                      <span className="font-bold text-right truncate max-w-[150px]" title={prepItem}>{prepItem}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })()}

            {/* Middle Section: Hourly Forecast Carousel */}
            <div className={`p-6 rounded-3xl ${theme.cardBg} border shadow-md backdrop-blur-md`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-sm font-bold tracking-tight">시간별 날씨 예보</h3>
                </div>
                <span className="text-[10px] opacity-50">카드를 눌러 상세 예보를 확인해보세요</span>
              </div>

              {/* Hourly Grid with horizontal scroll */}
              <div 
                ref={scrollContainerRef}
                className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 cursor-grab active:cursor-grabbing snap-x"
              >
                {upcomingHours.map((hour, idx) => {
                  const hourDate = new Date(hour.time);
                  const hourLabel = hourDate.getHours() === 0 
                    ? '오전 12시' 
                    : hourDate.getHours() < 12 
                      ? `오전 ${hourDate.getHours()}시` 
                      : hourDate.getHours() === 12 
                        ? '오후 12시' 
                        : `오후 ${hourDate.getHours() - 12}시`;
                  
                  const HourIcon = getWeatherIcon(hour.condition.code, hourDate.getHours() >= 6 && hourDate.getHours() < 20);
                  const isSelected = selectedHourIndex === idx;

                  return (
                    <motion.div
                      key={hour.time_epoch}
                      whileHover={{ y: -2, scale: 1.02 }}
                      onClick={() => setSelectedHourIndex(idx)}
                      className={`flex-shrink-0 w-[95px] p-3 rounded-2xl border backdrop-blur-sm flex flex-col items-center gap-2 snap-start cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-indigo-600/10 border-indigo-500 shadow-md ring-2 ring-indigo-500/20' 
                          : 'bg-white/20 dark:bg-slate-900/30 border-white/20 dark:border-slate-800/20'
                      }`}
                    >
                      <span className="text-[10px] opacity-60 font-medium">{hourLabel}</span>
                      <HourIcon className="w-7 h-7 text-indigo-400 drop-shadow-sm my-1" />
                      <span className="text-sm font-bold font-mono">{Math.round(hour.temp_c)}°</span>
                      
                      {/* Rain Chance */}
                      <span className={`text-[9px] font-semibold flex items-center gap-0.5 ${hour.chance_of_rain > 30 ? 'text-blue-500' : 'opacity-40'}`}>
                        <CloudRain className="w-2.5 h-2.5" />
                        {hour.chance_of_rain}%
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Detailed view of the selected hour */}
              {(() => {
                const hour = upcomingHours[selectedHourIndex];
                if (!hour) return null;
                const hDate = new Date(hour.time);
                const hLabel = hDate.getHours() === 0 
                  ? '오전 12시 (자정)' 
                  : hDate.getHours() < 12 
                    ? `오전 ${hDate.getHours()}시` 
                    : hDate.getHours() === 12 
                      ? '오후 12시 (정오)' 
                      : `오후 ${hDate.getHours() - 12}시`;
                
                const HourIcon = getWeatherIcon(hour.condition.code, hDate.getHours() >= 6 && hDate.getHours() < 20);

                return (
                  <motion.div 
                    key={selectedHourIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 p-4 rounded-2xl bg-indigo-500/5 dark:bg-slate-900/40 border border-indigo-500/10 flex flex-col md:flex-row gap-5 justify-between items-start md:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-500">
                        <HourIcon className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold flex items-center gap-1.5">
                          <span>{hLabel} 기상 상세 예보</span>
                          <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/10 font-mono">선택됨</span>
                        </h4>
                        <p className="text-xs opacity-75 mt-0.5">상태: <strong>{hour.condition.text}</strong> | 기온: <strong>{hour.temp_c}°C</strong></p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto text-xs border-t md:border-t-0 border-slate-200/25 pt-3.5 md:pt-0">
                      <div className="flex flex-col gap-0.5">
                        <span className="opacity-60 flex items-center gap-1"><CloudRain className="w-3.5 h-3.5 text-blue-400" /> 강수 확률</span>
                        <span className="font-bold font-mono text-sm">{hour.chance_of_rain}%</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="opacity-60 flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-sky-400" /> 대기 습도</span>
                        <span className="font-bold font-mono text-sm">{hour.humidity}%</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="opacity-60 flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-indigo-400" /> 풍속</span>
                        <span className="font-bold font-mono text-sm">{hour.wind_kph} km/h</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="opacity-60 flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-rose-400" /> 기온 체감</span>
                        <span className="font-bold font-mono text-sm">{hour.feelslike_c}°C</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })()}

            </div>

            {/* Bottom Row: 3-Day Forecast Detail */}
            <div className={`p-6 rounded-3xl ${theme.cardBg} border shadow-md backdrop-blur-md`}>
              <div className="flex items-center justify-between mb-4 border-b border-slate-200/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-sm font-bold tracking-tight">3일 기상 일기 예보</h3>
                </div>
                <span className="text-[10px] opacity-50">향후 3일간 정보</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {weatherData.forecast.forecastday.map((dayItem, idx) => {
                  const dayOfWeek = getKoreanDayOfWeek(dayItem.date);
                  const formattedDate = formatKoreanDate(dayItem.date);
                  const DayIcon = getWeatherIcon(dayItem.day.condition.code, true);

                  return (
                    <motion.div
                      key={dayItem.date}
                      whileHover={{ y: -2 }}
                      className="p-4 rounded-2xl bg-white/20 dark:bg-slate-900/30 border border-white/20 dark:border-slate-800/20 backdrop-blur-sm flex flex-col justify-between gap-4"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs opacity-60">{formattedDate}</p>
                          <h4 className="text-sm font-bold mt-0.5">{dayOfWeek}</h4>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-semibold border border-indigo-500/10">
                          {dayItem.day.condition.text}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-2">
                        <DayIcon className="w-12 h-12 text-indigo-500 drop-shadow-sm" />
                        
                        <div className="text-right">
                          <p className="text-xs opacity-60">최저 / 최고 기온</p>
                          <p className="text-base font-extrabold font-mono text-indigo-500">
                            {Math.round(dayItem.day.mintemp_c)}° / {Math.round(dayItem.day.maxtemp_c)}°
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] opacity-80 pt-2 border-t border-slate-200/20">
                        <div className="flex items-center gap-1">
                          <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                          <span>강수확률: <strong>{dayItem.day.daily_chance_of_rain}%</strong></span>
                        </div>
                        <div className="flex items-center gap-1 justify-end">
                          <Wind className="w-3.5 h-3.5 text-sky-400" />
                          <span>풍속: <strong>{Math.round(dayItem.day.maxwind_kph)}km/h</strong></span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

          </motion.main>
        )}

        {/* Informational Footer */}
        <footer className="text-center text-xs opacity-50 mt-8 mb-4 border-t border-slate-200/10 pt-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 Today's Weather. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
              WeatherAPI 공식문서 <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </footer>

      </div>
    </div>
  );
}
