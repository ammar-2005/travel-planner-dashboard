import { ApiService } from './ApiService.js';

export class EventsAPI extends ApiService {
  constructor() {
    super();
    this.baseURL = 'https://app.ticketmaster.com/discovery/v2';
    this.apiKey = 'VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y';
  }

  async getEvents(city, countryCode) {
    const url = `${this.baseURL}/events.json?apikey=${this.apiKey}&city=${encodeURIComponent(city)}&countryCode=${countryCode}&size=20`;
    return this.fetchData(url);
  }
}