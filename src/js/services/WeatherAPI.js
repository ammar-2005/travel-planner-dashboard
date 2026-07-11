
import { ApiService } from './ApiService.js';

export class WeatherAPI extends ApiService {
  constructor() {
    super();
    
  }
  async getForecast(lat, lng) {
  
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,weathercode&current_weather=true&timezone=auto&forecast_days=7`;
    
    const data = await this.fetchData(url);
    

    return this.formatWeatherData(data);
  }

 
  formatWeatherData(raw) {
    if (!raw || !raw.daily) return null;
    
    return {
      current: {
        temp: raw.current_weather?.temperature || '--',
        code: raw.current_weather?.weathercode || 0,
      },
      daily: raw.daily.time.map((date, index) => ({
        date: date,
        max: raw.daily.temperature_2m_max[index],
        min: raw.daily.temperature_2m_min[index],
        code: raw.daily.weathercode[index],
      })),
    };
  }
}