
import { ApiService } from './ApiService.js';

export class HolidaysAPI extends ApiService {
  constructor() {
    super();
    this.baseURL = 'https://date.nager.at/api/v3';
  }

  
  async getHolidays(year, countryCode) {
    return this.fetchData(`${this.baseURL}/PublicHolidays/${year}/${countryCode}`);
  }
  async getLongWeekends(year, countryCode) {
  return this.fetchData(`${this.baseURL}/LongWeekend/${year}/${countryCode}`);
}
}