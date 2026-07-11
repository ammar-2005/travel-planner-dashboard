export const AppState = {
  selectedCountry: {
    code: 'EG',
    name: 'Egypt',
    flag: 'https://flagcdn.com/w40/eg.png'
  },
  selectedCountryDetails: null,
  selectedCity: 'Cairo',
  selectedYear: new Date().getFullYear(),

  setCountry(country, details) {
    this.selectedCountry = country;
    this.selectedCountryDetails = details;
    this.selectedCity = details?.capital?.[0] || 'Cairo';
      localStorage.setItem('wanderlust_last_country', JSON.stringify(country));
    this.notifyListeners();
  },

  listeners: [],
  subscribe(callback) {
    this.listeners.push(callback);
  },
  notifyListeners() {
    this.listeners.forEach(cb => cb(this));
  }
};

