import { 
  Sun, 
  Moon, 
  CloudSun, 
  CloudMoon, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudDrizzle, 
  CloudLightning, 
  Wind,
  LucideIcon
} from 'lucide-react';

// Maps WeatherAPI condition codes to Lucide React Icons
export function getWeatherIcon(code: number, isDay: boolean = true): LucideIcon {
  // WeatherAPI Condition Codes: https://www.weatherapi.com/docs/weather_conditions.json
  switch (code) {
    case 1000: // Sunny / Clear
      return isDay ? Sun : Moon;
    case 1003: // Partly cloudy
      return isDay ? CloudSun : CloudMoon;
    case 1006: // Cloudy
    case 1009: // Overcast
      return Cloud;
    case 1030: // Mist
    case 1135: // Fog
    case 1147: // Freezing fog
      return Cloud; // Or Wind/Fog representation
    case 1063: // Patchy rain nearby
    case 1150: // Patchy light drizzle
    case 1153: // Light drizzle
    case 1180: // Patchy light rain
    case 1183: // Light rain
    case 1240: // Light rain shower
      return CloudDrizzle;
    case 1066: // Patchy snow nearby
    case 1210: // Patchy light snow
    case 1213: // Light snow
    case 1255: // Light snow showers
      return CloudSnow;
    case 1186: // Moderate rain at times
    case 1189: // Moderate rain
    case 1192: // Heavy rain at times
    case 1195: // Heavy rain
    case 1243: // Moderate or heavy rain shower
    case 1246: // Torrential rain shower
      return CloudRain;
    case 1216: // Patchy moderate snow
    case 1219: // Moderate snow
    case 1222: // Patchy heavy snow
    case 1225: // Heavy snow
    case 1258: // Moderate or heavy snow showers
      return CloudSnow;
    case 1087: // Thundery outbreaks nearby
    case 1273: // Patchy light rain with thunder
    case 1276: // Moderate or heavy rain with thunder
    case 1279: // Patchy light snow with thunder
    case 1282: // Moderate or heavy snow with thunder
      return CloudLightning;
    default:
      return Cloud;
  }
}

// Returns a beautiful background gradient and theme classes based on weather condition & is_day
export interface ThemeConfig {
  gradient: string;
  cardBg: string;
  accentColor: string;
  textColor: string;
  glassBg: string;
}

export function getThemeByCondition(code: number, isDay: boolean = true): ThemeConfig {
  const isNight = !isDay;
  
  if (isNight) {
    return {
      gradient: 'from-[#0f172a] via-[#1e1b4b] to-[#020617]', // Deep Midnight Indigo
      cardBg: 'bg-slate-900/60 border-slate-800/80',
      accentColor: 'text-indigo-400',
      textColor: 'text-slate-100',
      glassBg: 'bg-slate-900/40 backdrop-blur-md border border-slate-800/50'
    };
  }

  // Day themes based on condition
  switch (code) {
    case 1000: // Clear / Sunny
      return {
        gradient: 'from-amber-50 via-orange-100/50 to-blue-100/40', // Golden Warm Sunny Sky
        cardBg: 'bg-white/70 border-amber-200/40',
        accentColor: 'text-amber-500',
        textColor: 'text-slate-800',
        glassBg: 'bg-white/40 backdrop-blur-md border border-white/50'
      };
    case 1003: // Partly cloudy
      return {
        gradient: 'from-blue-50 via-sky-100/40 to-slate-100/50', // Soft Bright Sky
        cardBg: 'bg-white/75 border-slate-200/50',
        accentColor: 'text-sky-500',
        textColor: 'text-slate-800',
        glassBg: 'bg-white/40 backdrop-blur-md border border-white/50'
      };
    case 1006: // Cloudy
    case 1009: // Overcast
    case 1030: // Mist
    case 1135: // Fog
      return {
        gradient: 'from-slate-100 via-zinc-100 to-slate-200/50', // Silver Grey
        cardBg: 'bg-white/80 border-slate-200/60',
        accentColor: 'text-slate-500',
        textColor: 'text-slate-800',
        glassBg: 'bg-white/40 backdrop-blur-md border border-white/50'
      };
    case 1063: // Rain showers
    case 1180:
    case 1183:
    case 1186:
    case 1189:
    case 1192:
    case 1195:
    case 1240:
    case 1243:
      return {
        gradient: 'from-slate-200 via-sky-200/50 to-indigo-100/40', // Cool Rainy Sky
        cardBg: 'bg-white/75 border-sky-200/40',
        accentColor: 'text-indigo-500',
        textColor: 'text-slate-800',
        glassBg: 'bg-white/40 backdrop-blur-md border border-white/50'
      };
    case 1066: // Snow
    case 1210:
    case 1213:
    case 1216:
    case 1219:
    case 1222:
    case 1225:
      return {
        gradient: 'from-sky-50 via-slate-100 to-blue-50', // Soft Snowy White/Blue
        cardBg: 'bg-white/80 border-blue-100/40',
        accentColor: 'text-blue-400',
        textColor: 'text-slate-800',
        glassBg: 'bg-white/40 backdrop-blur-md border border-white/50'
      };
    case 1087: // Thunderstorm
    case 1273:
    case 1276:
      return {
        gradient: 'from-slate-800 via-slate-900 to-[#1e293b]', // Dark Stormy
        cardBg: 'bg-slate-900/70 border-slate-800/80',
        accentColor: 'text-yellow-400',
        textColor: 'text-slate-100',
        glassBg: 'bg-slate-900/50 backdrop-blur-md border border-slate-800/40'
      };
    default:
      return {
        gradient: 'from-blue-50 via-sky-100/40 to-slate-100/50',
        cardBg: 'bg-white/75 border-slate-200/50',
        accentColor: 'text-sky-500',
        textColor: 'text-slate-800',
        glassBg: 'bg-white/40 backdrop-blur-md border border-white/50'
      };
  }
}

// Formats AQI index to Korean and sets safety colors
export interface AqiDetail {
  label: string;
  color: string; // Tailwind class
  textColor: string;
  desc: string;
}

export function getAqiDetail(usEpaIndex: number = 1): AqiDetail {
  switch (usEpaIndex) {
    case 1:
      return { label: '좋음', color: 'bg-emerald-500', textColor: 'text-emerald-500', desc: '야외 활동을 하기 좋은 공기 질입니다.' };
    case 2:
      return { label: '보통', color: 'bg-amber-500', textColor: 'text-amber-500', desc: '민감한 군은 장시간 실외 활동 시 주의해 주세요.' };
    case 3:
      return { label: '민감군 예민', color: 'bg-orange-500', textColor: 'text-orange-500', desc: '노약자나 어린이는 오랜 야외 활동을 삼가세요.' };
    case 4:
      return { label: '나쁨', color: 'bg-rose-500', textColor: 'text-rose-500', desc: '건강에 해롭습니다. 야외 활동을 자제하고 마스크를 착용하세요.' };
    case 5:
      return { label: '매우 나쁨', color: 'bg-purple-500', textColor: 'text-purple-500', desc: '실외 활동을 제한하고 무리한 육체 활동을 삼가세요.' };
    case 6:
      return { label: '위험', color: 'bg-rose-800', textColor: 'text-rose-900', desc: '심각한 위험 상태입니다. 실내에 머무르세요.' };
    default:
      return { label: '정보 없음', color: 'bg-slate-400', textColor: 'text-slate-400', desc: '' };
  }
}

// Converts day of the week to Korean
export function getKoreanDayOfWeek(dateStr: string): string {
  const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  const date = new Date(dateStr);
  
  // Check if it's today or tomorrow
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  
  if (date.toDateString() === today.toDateString()) {
    return '오늘';
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return '내일';
  }
  
  return days[date.getDay()];
}

// Format date nicely: "7월 18일"
export function formatKoreanDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

// Generate personalized, professional, and helpful Korean activity recommendation in one line
export function getActivityRecommendation(
  code: number, 
  tempC: number, 
  rainChance: number, 
  usEpaIndex: number = 1
): string {
  // 1. Extreme Air Quality check first
  if (usEpaIndex >= 4) {
    return '⚠️ 미세먼지 수치가 매우 나쁩니다! 가급적 야외 활동을 삼가고, 실내 헬스장이나 미술관 관람 등의 실내 활동을 권장하며 마스크를 꼭 착용하세요.';
  }

  // 2. Heavy Rain / Thunderstorm / High Rain Chance
  const isRainyCondition = [1063, 1180, 1183, 1186, 1189, 1192, 1195, 1240, 1243, 1087, 1273, 1276].includes(code);
  if (isRainyCondition || rainChance >= 70) {
    return '🌧️ 비 소식이 있으니 외출 시 우산을 꼭 챙기시고, 아늑한 카페 투어나 실내 도서관 독서, 또는 홈 트레이닝을 적극 추천합니다.';
  }

  // 3. Snowy Condition
  const isSnowyCondition = [1066, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258].includes(code);
  if (isSnowyCondition) {
    return '❄️ 하얀 눈이 내리는 낭만적인 날씨네요! 길 미끄러움에 특별히 주의하시고, 따뜻한 핫초코와 함께 창밖 눈사람 구경을 즐겨보세요.';
  }

  // 4. Hot Weather
  if (tempC >= 30) {
    return '☀️ 낮 기온이 30도를 웃도는 무더운 날씨입니다. 뜨거운 한낮에는 시원한 에어컨 아래에서 휴식을 취하시거나 수분 섭취를 넉넉히 해주세요.';
  }

  // 5. Cold Weather
  if (tempC <= 3) {
    return '🧣 영하권에 가까운 매서운 추위입니다. 두꺼운 아우터와 목도리, 핫팩으로 중무장하시고 온천 방문이나 따뜻한 국물 요리를 추천드려요.';
  }

  // 6. Dust is slightly bad
  if (usEpaIndex === 3) {
    return '😷 미세먼지가 다소 있어 민감하신 분들은 기침을 유발할 수 있으니, 환기는 자제하고 복합 쇼핑몰 등 대형 실내 공간에서 활기차게 보내세요.';
  }

  // 7. Perfect Pleasant Weather
  if (tempC >= 18 && tempC <= 25 && rainChance < 30) {
    return '🌳 날씨가 선선하고 기온이 완벽합니다! 오늘이야말로 한강 공원 산책, 자전거 라이딩, 야외 테라스 브런치를 즐기기에 더할 나위 없는 최고의 날입니다.';
  }

  // 8. Cool Weather (Spring/Autumn transitions)
  if (tempC >= 10 && tempC < 18) {
    return '🧥 가벼운 외투나 가디건을 걸치고 가을/봄 감성을 느끼며 공원 가벼운 조깅이나 야외 골프, 드라이브를 떠나기 매우 좋습니다.';
  }

  // 9. Default Sunny / Clear Day
  if (code === 1000) {
    return '✨ 눈부시게 화창한 맑은 날입니다! 자외선 차단제를 꼼꼼히 바르시고 이불 빨래를 널거나 기분 좋은 산책으로 비타민D를 충전해 보세요.';
  }

  // 10. Normal Cloudy / Calm Day
  return '☁️ 선선한 바람이 부는 차분한 날씨입니다. 너무 덥지도 춥지도 않아 야외 걷기 운동이나 차분하게 동네 서점 가기 좋은 일상을 보내보세요.';
}

