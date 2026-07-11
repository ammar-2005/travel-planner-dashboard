
import { ApiService } from './ApiService.js';
import { countriesData } from '../data/countriesData.js';

export class CountriesAPI extends ApiService {
  constructor() {
    super();
    this.countriesMap = new Map();
    this.isReady = false;
  }

 async init() {
  countriesData.forEach(country => {
    if (!country || !country.countryCode) return;
    this.countriesMap.set(country.countryCode, country);
  });
  console.log('Total Stored Countries', this.countriesMap.size);
  this.isReady = true;
}

  // async loadFromJSON() {
  //   try {
  //      const jsonUrl = new URL('../data/countries.json', import.meta.url);
  //       const response = await fetch(jsonUrl);
  //     if (!response.ok) throw new Error('Load failed JSON');
  //     const data = await response.json();

  //     if (Array.isArray(data)) {
  //       data.forEach(country => {
  //         if (!country || !country.countryCode) return;
  //         this.countriesMap.set(country.countryCode, country);
  //       });
  //       console.log('Total Stored Countries', this.countriesMap.size);
  //       return;
  //     }
  //   } catch (err) {
  //     console.warn(' Load failed JSON, using fallback data:', err);
  //   }
  //   this.loadFallbackData();
  // }

  // loadFallbackData() {
  //   const fallback = [
  //     { countryCode: 'EG', name: 'Egypt', capital: ['Cairo'], population: 102334403, region: 'Africa' },
  //     { countryCode: 'US', name: 'United States', capital: ['Washington, D.C.'], population: 331000000, region: 'Americas' },
  //     { countryCode: 'SA', name: 'Saudi Arabia', capital: ['Riyadh'], population: 34813871, region: 'Asia' },
  //   ];
  //   fallback.forEach(c => this.countriesMap.set(c.countryCode, c));
  //   console.log('Using fallback data');
  // }


  getAllCountries() {
    if (!this.isReady) {
      console.warn('Data not loaded yet');
      return [];
    }
    return Array.from(this.countriesMap.values())
      .filter(c => c && c.countryCode && c.name)
      .map(c => ({
        countryCode: c.countryCode,
        name: c.name,
      }));
  }

 
async getCountryDetails(countryCode) {
  if (!this.isReady) return null;
  try {
    const url = `https://countries.dev/alpha/${countryCode}?full=true`;
    const data = await this.fetchData(url);
    const formatted = this.formatCountryData(data);

   
    if (!formatted.latlng || (formatted.latlng[0] === 0 && formatted.latlng[1] === 0)) {
      const countryName = formatted.name || data.name;
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(countryName)}&count=1`;
      try {
        const geoData = await this.fetchData(geoUrl);
        if (geoData?.results?.[0]) {
          formatted.latlng = [geoData.results[0].latitude, geoData.results[0].longitude];
          console.log(` Using fallback coordinates for ${countryName}:`, formatted.latlng);
        }
      } catch (geoErr) {
        console.warn(' Failed to fetch fallback coordinates');
      }
    }

    return formatted;
  } catch (err) {
    console.warn(` Failed to fetch details for ${countryCode} from API`, err);
    const basic = this.countriesMap.get(countryCode);
    return basic ? { capital: ['N/A'], population: 0, latlng: [0, 0], name: basic.name } : null;
  }
}

formatCountryData(data) {
  return {
    capital: Array.isArray(data.capital) ? data.capital : [data.capital || 'N/A'],
    population: data.population?.toLocaleString() || 'N/A',
    area: data.area?.toLocaleString() || 'N/A',
    region: data.region || 'N/A',
    subregion: data.subregion || '',
     officialName: data.name || data.officialName || '',
    currencies: Array.isArray(data.currencies)
      ? data.currencies.map(c => `${c.name} (${c.symbol || ''})`).join(', ')
      : 'N/A', 
    languages: Array.isArray(data.languages)
      ? data.languages.map(l => l.name).join(', ')
      : 'N/A', 
    borders: data.borders || [],
    flag: data.flags?.png || '',
    maps: data.maps?.googleMaps || '#',
    timezones: data.timezones || [],
    latlng: data.latlng || [0, 0],
    callingCodes: data.callingCodes || ['N/A'],
    car: { side: 'N/A' }, 
    startOfWeek: 'Monday', 
  };
}
}