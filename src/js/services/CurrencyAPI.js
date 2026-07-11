import { ApiService } from './ApiService.js';

export class CurrencyAPI extends ApiService {
  constructor() {
    super();
    this.baseURL = 'https://open.er-api.com/v6/latest'; 
  }

  async getRates(baseCurrency = 'USD') {
    return this.fetchData(`${this.baseURL}/${baseCurrency}`);
  }
}