export interface WeatherCondition {
  text: string;
  icon: string;
  code: number;
}

export interface AirQuality {
  pm2_5?: number;
  pm10?: number;
  'us-epa-index'?: number;
  'gb-defra-index'?: number;
}

export interface CurrentWeather {
  temp_c: number;
  temp_f: number;
  is_day: number;
  condition: WeatherCondition;
  wind_kph: number;
  wind_dir: string;
  pressure_mb: number;
  precip_mm: number;
  humidity: number;
  cloud: number;
  feelslike_c: number;
  uv: number;
  air_quality?: AirQuality;
}

export interface LocationInfo {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  tz_id: string;
  localtime_epoch: number;
  localtime: string;
}

export interface HourForecast {
  time: string;
  time_epoch: number;
  temp_c: number;
  condition: WeatherCondition;
  wind_kph: number;
  humidity: number;
  chance_of_rain: number;
  will_it_rain: number;
}

export interface DayForecast {
  maxtemp_c: number;
  mintemp_c: number;
  avgtemp_c: number;
  maxwind_kph: number;
  totalprecip_mm: number;
  totalsnow_cm: number;
  avgvis_km: number;
  avghumidity: number;
  daily_will_it_rain: number;
  daily_chance_of_rain: number;
  daily_will_it_snow: number;
  daily_chance_of_snow: number;
  condition: WeatherCondition;
  uv: number;
}

export interface ForecastDayItem {
  date: string;
  date_epoch: number;
  day: DayForecast;
  hour: HourForecast[];
}

export interface WeatherData {
  location: LocationInfo;
  current: CurrentWeather;
  forecast: {
    forecastday: ForecastDayItem[];
  };
}
