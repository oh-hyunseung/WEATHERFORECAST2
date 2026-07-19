import { WeatherData } from '../types';

export function generateMockWeatherData(city: string): WeatherData {
  // Normalize city name
  const cityName = city.trim();
  
  // Decide weather based on city name hash for consistency
  let hash = 0;
  for (let i = 0; i < cityName.length; i++) {
    hash = cityName.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const isSunny = hash % 3 === 0;
  const isRainy = hash % 3 === 1;
  const isCloudy = hash % 3 === 2;

  let temp = 22 + (hash % 10); // 22 to 31
  let conditionText = '맑음';
  let conditionCode = 1000;
  let humidity = 45 + (hash % 40); // 45 to 85
  let windSpeed = 5 + (hash % 20); // 5 to 25
  let uv = 3 + (hash % 6); // 3 to 8
  let epaIndex = 1 + (hash % 3); // 1 to 3 (Good to Sensitive)

  if (isRainy) {
    temp = 17 + (hash % 6); // 17 to 22
    conditionText = '가벼운 소나기';
    conditionCode = 1063;
    humidity = 80 + (hash % 15);
    uv = 1 + (hash % 2);
  } else if (isCloudy) {
    temp = 19 + (hash % 7); // 19 to 25
    conditionText = '구름 많음';
    conditionCode = 1003;
    humidity = 60 + (hash % 15);
    uv = 2 + (hash % 3);
  }

  const currentDate = new Date();
  const formatTime = (d: Date) => {
    return d.toISOString().replace('T', ' ').substring(0, 16);
  };

  const forecastdays = Array.from({ length: 3 }).map((_, dayIndex) => {
    const forecastDate = new Date();
    forecastDate.setDate(currentDate.getDate() + dayIndex);
    const dateStr = forecastDate.toISOString().split('T')[0];

    // Daily averages
    const maxTemp = temp + 3 - (dayIndex * 2);
    const minTemp = temp - 4 - (dayIndex * 1);
    const avgTemp = (maxTemp + minTemp) / 2;

    // Daily condition
    let dayConditionText = conditionText;
    let dayConditionCode = conditionCode;
    let chanceOfRain = isRainy ? 85 : (isCloudy ? 40 : 10);

    if (dayIndex === 1) {
      if (isSunny) {
        dayConditionText = '구름 많음';
        dayConditionCode = 1003;
        chanceOfRain = 35;
      } else {
        dayConditionText = '맑음';
        dayConditionCode = 1000;
        chanceOfRain = 5;
      }
    } else if (dayIndex === 2) {
      if (isRainy) {
        dayConditionText = '맑음';
        dayConditionCode = 1000;
        chanceOfRain = 10;
      } else {
        dayConditionText = '비';
        dayConditionCode = 1189;
        chanceOfRain = 80;
      }
    }

    // Hourly
    const hours = Array.from({ length: 24 }).map((_, hourIndex) => {
      const hourTime = `${dateStr} ${hourIndex.toString().padStart(2, '0')}:00`;
      
      // Calculate temp curve (cooler in morning, warmer in afternoon)
      const hourRad = (hourIndex - 6) * (Math.PI / 12);
      const hourTemp = Math.round(avgTemp + Math.sin(hourRad) * (maxTemp - minTemp) / 2);
      
      let hrConditionText = dayConditionText;
      let hrConditionCode = dayConditionCode;
      let hrChanceOfRain = chanceOfRain;

      if (hourIndex < 6 || hourIndex > 20) {
        // Night hourly
        if (dayConditionCode === 1000) {
          hrConditionText = '맑음';
          hrConditionCode = 1000;
        }
      }

      return {
        time: hourTime,
        time_epoch: Math.floor(forecastDate.getTime() / 1000) + (hourIndex * 3600),
        temp_c: hourTemp,
        condition: {
          text: hrConditionText,
          icon: `//cdn.weatherapi.com/weather/64x64/${hourIndex < 6 || hourIndex > 20 ? 'night' : 'day'}/${hrConditionCode}.png`,
          code: hrConditionCode
        },
        wind_kph: windSpeed,
        humidity: humidity,
        chance_of_rain: hrChanceOfRain,
        will_it_rain: hrChanceOfRain > 50 ? 1 : 0
      };
    });

    return {
      date: dateStr,
      date_epoch: Math.floor(forecastDate.getTime() / 1000),
      day: {
        maxtemp_c: Math.round(maxTemp),
        mintemp_c: Math.round(minTemp),
        avgtemp_c: Math.round(avgTemp),
        maxwind_kph: windSpeed + 5,
        totalprecip_mm: isRainy ? 5.5 : 0,
        totalsnow_cm: 0,
        avgvis_km: 10,
        avghumidity: humidity,
        daily_will_it_rain: chanceOfRain > 50 ? 1 : 0,
        daily_chance_of_rain: chanceOfRain,
        daily_will_it_snow: 0,
        daily_chance_of_snow: 0,
        condition: {
          text: dayConditionText,
          icon: `//cdn.weatherapi.com/weather/64x64/day/${dayConditionCode}.png`,
          code: dayConditionCode
        },
        uv: uv
      },
      hour: hours
    };
  });

  return {
    location: {
      name: cityName,
      region: '데모 지역',
      country: cityName === 'Seoul' || cityName === '서울' ? '대한민국' : 'Demo Country',
      lat: 37.5665,
      lon: 126.978,
      tz_id: 'Asia/Seoul',
      localtime_epoch: Math.floor(currentDate.getTime() / 1000),
      localtime: formatTime(currentDate)
    },
    current: {
      temp_c: Math.round(temp),
      temp_f: Math.round(temp * 1.8 + 32),
      is_day: currentDate.getHours() >= 6 && currentDate.getHours() < 20 ? 1 : 0,
      condition: {
        text: conditionText,
        icon: `//cdn.weatherapi.com/weather/64x64/${currentDate.getHours() >= 6 && currentDate.getHours() < 20 ? 'day' : 'night'}/${conditionCode}.png`,
        code: conditionCode
      },
      wind_kph: windSpeed,
      wind_dir: 'NNE',
      pressure_mb: 1013,
      precip_mm: isRainy ? 1.5 : 0,
      humidity: humidity,
      cloud: isSunny ? 10 : (isCloudy ? 75 : 90),
      feelslike_c: Math.round(temp + (humidity > 70 ? 2 : -1)),
      uv: uv,
      air_quality: {
        pm2_5: Math.round(10 + (hash % 45)), // 10 to 55
        pm10: Math.round(15 + (hash % 60)),
        'us-epa-index': epaIndex
      }
    },
    forecast: {
      forecastday: forecastdays
    }
  };
}
