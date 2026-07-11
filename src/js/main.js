
import { AppState } from './state/AppState.js';
import { CountriesAPI } from './services/CountriesAPI.js';
import { HolidaysAPI } from './services/HolidaysAPI.js';
import { EventsAPI } from './services/EventsAPI.js';
import { WeatherAPI } from './services/WeatherAPI.js';
import { plansManager } from './managers/PlansManager.js';
import { CurrencyAPI } from './services/CurrencyAPI.js';

const currencyAPI = new CurrencyAPI();
const countriesAPI = new CountriesAPI();
const holidaysAPI = new HolidaysAPI();
const eventsAPI = new EventsAPI();
const weatherAPI = new WeatherAPI();

//  updata dashboard with country details
function updateDashboardUI(state) {
  const details = state.selectedCountryDetails;
  if (!details) return;
  const country = state.selectedCountry;
  const code = country.code.toLowerCase();

  const flagImg = document.getElementById('selected-country-flag');
  if (flagImg) flagImg.src = `https://flagcdn.com/w80/${code}.png`;
  document.getElementById('selected-country-name').textContent = country.name;
  document.getElementById('selected-city-name').textContent = `• ${state.selectedCity || details.capital?.[0] || 'N/A'}`;

  const citySelect = document.getElementById('global-city');
  if (citySelect) {
    const capital = state.selectedCity || details.capital?.[0] || 'N/A';
    citySelect.innerHTML = `<option value="${capital}" selected>${capital}</option>`;
  }

const infoContainer = document.getElementById('dashboard-country-info');
if (!infoContainer) return;

const currencyTags = details.currencies && details.currencies !== 'N/A'
  ? details.currencies.split(', ').map(c => `<span class="extra-tag">${c}</span>`).join('')
  : '<span class="extra-tag">N/A</span>';

const languageTags = details.languages && details.languages !== 'N/A'
  ? details.languages.split(', ').map(l => `<span class="extra-tag">${l}</span>`).join('')
  : '<span class="extra-tag">N/A</span>';

const borderTags = details.borders && details.borders.length > 0
  ? details.borders.map(b => `<span class="extra-tag border-tag">${b}</span>`).join('')
  : '<span class="extra-tag border-tag">None</span>';

infoContainer.innerHTML = `
  <div class="dashboard-country-header">
    <img src="https://flagcdn.com/w160/${code}.png" alt="${country.name}" class="dashboard-country-flag">
    <div class="dashboard-country-title">
      <h3>${country.name}</h3>
      <p class="official-name">${details.officialName || country.name}</p>
      <span class="region"><i class="fa-solid fa-location-dot"></i> ${details.region} • ${details.subregion}</span>
    </div>
  </div>

  <div class="dashboard-country-grid">
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-building-columns"></i>
      <span class="label">Capital</span>
      <span class="value">${details.capital?.[0] || 'N/A'}</span>
    </div>
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-users"></i>
      <span class="label">Population</span>
      <span class="value">${details.population}</span>
    </div>
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-ruler-combined"></i>
      <span class="label">Area</span>
      <span class="value">${details.area} km²</span>
    </div>
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-globe"></i>
      <span class="label">Continent</span>
      <span class="value">${details.region}</span>
    </div>
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-phone"></i>
      <span class="label">Calling Code</span>
      <span class="value">${details.callingCodes?.[0] || 'N/A'}</span>
    </div>
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-car"></i>
      <span class="label">Driving Side</span>
      <span class="value">${details.car?.side || 'N/A'}</span>
    </div>
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-calendar-week"></i>
      <span class="label">Week Starts</span>
      <span class="value">${details.startOfWeek || 'N/A'}</span>
    </div>
  </div>

  <div class="dashboard-country-extras">
    <div class="dashboard-country-extra">
      <h4><i class="fa-solid fa-coins"></i> Currency</h4>
      <div class="extra-tags">${currencyTags}</div>
    </div>
    <div class="dashboard-country-extra">
      <h4><i class="fa-solid fa-language"></i> Languages</h4>
      <div class="extra-tags">${languageTags}</div>
    </div>
    <div class="dashboard-country-extra">
      <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
      <div class="extra-tags">${borderTags}</div>
    </div>
  </div>

  <div class="dashboard-country-actions">
    <a href="${details.maps}" target="_blank" class="btn-map-link">
      <i class="fa-solid fa-map"></i> View on Google Maps
    </a>
  </div>
`;}
// details holidays
async function renderHolidays(state) {
  const container = document.getElementById('holidays-content');
  if (!container) return;

  const country = state.selectedCountry;
  const year = state.selectedYear;

  try {
    const holidays = await holidaysAPI.getHolidays(year, country.code);
    if (!holidays || holidays.length === 0) {
      container.innerHTML = '<p class="text-center text-muted">No holidays found.</p>';
      return;
    }

    container.innerHTML = '';
    holidays.forEach(holiday => {
      const card = document.createElement('div');
      card.className = 'holiday-card';
      card.innerHTML = `
        <div class="holiday-card-header">
          <span class="holiday-type">Public Holiday</span>
          <button class="holiday-action-btn" 
                  data-id="holiday-${holiday.date}-${holiday.localName}" 
                  data-name="${holiday.localName}" 
                  data-date="${holiday.date}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="holiday-card-body">
          <h3 class="holiday-title">${holiday.localName}</h3>
          <p class="holiday-name-en">${holiday.name || ''}</p>
          <div class="holiday-meta">
            <div class="meta-item">
              <i class="fa-regular fa-calendar"></i>
              <span class="holiday-date">${holiday.date}</span>
            </div>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
    bindSaveEvents();

  } catch (error) {
    console.error('Failed to render holidays:', error);
    container.innerHTML = '<p class="text-center text-danger">Error loading holidays.</p>';
  }
}
// details events
async function renderEvents(state) {
  const container = document.getElementById('events-content');
  if (!container) return;

  const details = state.selectedCountryDetails;
  const country = state.selectedCountry;
  const city = state.selectedCity || details?.capital?.[0];

  if (!city) {
    container.innerHTML = '<p class="text-center text-muted">No city selected.</p>';
    return;
  }

  try {
    const data = await eventsAPI.getEvents(city, country.code);
    const events = data?._embedded?.events;

    if (!events || events.length === 0) {
      container.innerHTML = '<p class="text-center text-muted">No events found for this city.</p>';
      return;
    }

    container.innerHTML = '';
    events.forEach(event => {
      const eventDate = event.dates?.start?.localDate;
      const eventTime = event.dates?.start?.localTime;
      const dateLabel = eventDate
        ? new Date(eventDate).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'TBD';
      const venueName = event._embedded?.venues?.[0]?.name || city;
      const category = event.classifications?.[0]?.segment?.name || 'Event';
      const image = event.images?.[0]?.url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=400&q=80';

      const card = document.createElement('div');
      card.className = 'event-card';
      card.innerHTML = `
        <div class="event-card-image">
          <img src="${image}" alt="${event.name}">
          <span class="event-card-category">${category}</span>
          <button class="event-card-save"
                  data-id="event-${event.id}"
                  data-name="${event.name}"
                  data-date="${eventDate || 'N/A'}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="event-card-body">
          <h3>${event.name}</h3>
          <div class="event-card-info">
            <div><i class="fa-regular fa-calendar"></i>${dateLabel}${eventTime ? ' at ' + eventTime.slice(0, 5) : ''}</div>
            <div><i class="fa-solid fa-location-dot"></i>${venueName}</div>
          </div>
          <div class="event-card-footer">
            <button class="btn-event"><i class="fa-regular fa-heart"></i> Save</button>
            <a href="${event.url || '#'}" target="_blank" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
          </div>
        </div>
      `;
      container.appendChild(card);
    });

    bindSaveEvents();

  } catch (error) {
    console.error('Failed to render events:', error);
    container.innerHTML = '<p class="text-center text-danger">Error loading events.</p>';
  }
}
// details weather
async function renderWeather(state) {
  const container = document.getElementById('weather-content');
  if (!container) return;
  const details = state.selectedCountryDetails;
   console.log('🌤️ Weather check - details:', details); 
  console.log('🌤️ Weather check - latlng:', details?.latlng); 
  if (!details || !details.latlng) {
    container.innerHTML = '<p>No coordinates available.</p>';
    return;
  }
  const [lat, lng] = details.latlng;
  try {
    const data = await weatherAPI.getForecast(lat, lng);
    if (!data) {
      container.innerHTML = '<p>Weather data not available.</p>';
      return;
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const forecastHtml = data.daily.map((day, index) => {
      const date = new Date(day.date);
      const dayLabel = index === 0 ? 'Today' : dayNames[date.getDay()];
      const dateLabel = date.toLocaleDateString('en', { day: 'numeric', month: 'short' });
      return `
        <div class="forecast-day ${index === 0 ? 'today' : ''}">
          <div class="forecast-day-name">
            <span class="day-label">${dayLabel}</span>
            <span class="day-date">${dateLabel}</span>
          </div>
          <div class="forecast-icon"><i class="fa-solid fa-sun"></i></div>
          <div class="forecast-temps">
            <span class="temp-max">${Math.round(day.max)}°</span>
            <span class="temp-min">${Math.round(day.min)}°</span>
          </div>
          <div class="forecast-precip"></div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="weather-hero-card weather-sunny">
        <div class="weather-location">
          <i class="fa-solid fa-location-dot"></i>
          <span>${state.selectedCity}</span>
          <span class="weather-time">${new Date().toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <div class="weather-hero-main">
          <div class="weather-hero-left">
            <div class="weather-hero-icon"><i class="fa-solid fa-sun"></i></div>
            <div class="weather-hero-temp">
              <span class="temp-value">${Math.round(data.current.temp)}</span>
              <span class="temp-unit">°C</span>
            </div>
          </div>
          <div class="weather-hero-right">
            <div class="weather-condition">Current conditions</div>
            <div class="weather-high-low">
              <span class="high"><i class="fa-solid fa-arrow-up"></i> ${Math.round(data.daily[0].max)}°</span>
              <span class="low"><i class="fa-solid fa-arrow-down"></i> ${Math.round(data.daily[0].min)}°</span>
            </div>
          </div>
        </div>
      </div>

      <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
        <div class="forecast-list">
          ${forecastHtml}
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<p class="error">Failed to load weather.</p>';
  }
}
 
// details longweekends
async function renderLongWeekends(state) {
  const container = document.getElementById('lw-content');
  if (!container) return;

  const country = state.selectedCountry;
  if (!country) return;

  try {
    let data = await holidaysAPI.getLongWeekends(state.selectedYear, country.code);

    if (!data || data.length === 0) {
      console.log(`💡 توليد إجازات مطولة احتياطية لـ ${country.name}`);
      data = [
        { startDate: `${state.selectedYear}-05-01`, endDate: `${state.selectedYear}-05-04`, dayCount: 4, needBridgeDay: true },
        { startDate: `${state.selectedYear}-10-06`, endDate: `${state.selectedYear}-10-09`, dayCount: 3, needBridgeDay: false }
      ];
    }

    container.innerHTML = '';
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    data.forEach((lw, index) => {
      const startDate = new Date(lw.startDate);
      const endDate = new Date(lw.endDate);
      const options = { month: 'short', day: 'numeric' };

      const card = document.createElement('div');
      card.className = 'lw-card';

      const isLong = lw.dayCount >= 4;
      const infoClass = isLong ? 'success' : 'warning';
      const badgeText = isLong ? 'Epic Break' : 'Short Escape';

      // ✅ بناء كل يوم فعلياً من تاريخ البداية للنهاية
      let daysHtml = '';
      const current = new Date(startDate);
      while (current <= endDate) {
        const dayOfWeek = current.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        daysHtml += `
          <div class="lw-day ${isWeekend ? 'weekend' : ''}">
            <span class="name">${dayNames[dayOfWeek]}</span>
            <span class="num">${current.getDate()}</span>
          </div>`;
        current.setDate(current.getDate() + 1);
      }

      card.innerHTML = `
        <div class="lw-card-header">
          <span class="lw-badge">${badgeText}</span>
          <button class="lw-card-save holiday-action-btn"
                  data-id="lw-${country.code}-${index}"
                  data-name="Long Weekend (${lw.dayCount} Days) - ${country.name}"
                  data-date="${lw.startDate}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="lw-dates">
          <i class="fa-solid fa-plane-departure"></i>
          <span>${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}</span>
        </div>
        <div class="lw-info-box ${infoClass}">
          <i class="fa-solid fa-circle-info"></i>
          <span>Total Duration: <strong>${lw.dayCount} Days</strong> off.</span>
        </div>
        <div class="lw-days-visual">
          ${daysHtml}
        </div>
      `;
      container.appendChild(card);
    });

    bindSaveEvents();

  } catch (error) {
    console.error('Error fetching long weekends:', error);
    container.innerHTML = `<p class="error-msg">Failed to load long weekends.</p>`;
  }
}



  // calculate the converter
function setupCurrencyConverter() {
  const convertBtn = document.getElementById('convert-btn');
  const swapBtn = document.getElementById('swap-currencies-btn');
  const fromSelect = document.getElementById('currency-from');
  const toSelect = document.getElementById('currency-to');
  const amountInput = document.getElementById('currency-amount');
  
 
  const resultAmount = document.querySelector('.currency-result-value') || document.getElementById('currency-result'); 

  if (!convertBtn || !amountInput) return;

  convertBtn.addEventListener('click', async (e) => {
    e.preventDefault(); 

    const amount = parseFloat(amountInput.value);
    const fromCurrency = fromSelect.value;
    const toCurrency = toSelect.value;

    if (isNaN(amount) || amount <= 0) {
      Swal.fire({ title: 'Invalid Amount', text: 'Please enter a valid amount to convert.', icon: 'warning' });
      return;
    }

    try {
     
      convertBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Converting...`;
      convertBtn.disabled = true;

      const data = await currencyAPI.getRates(fromCurrency);
      
      if (data && data.rates) {
        const rate = data.rates[toCurrency];
        const result = amount * rate;

        const currencyResultContainer = document.querySelector('.currency-converter-card') || convertBtn.parentElement;
      
        let resultContainer = document.getElementById('currency-result-box');
        if (!resultContainer) {
          resultContainer = document.createElement('div');
          resultContainer.id = 'currency-result-box';
          currencyResultContainer.appendChild(resultContainer);
        }

        resultContainer.innerHTML = `
          <div class="text-center mt-4 pt-3 border-top">
            <div class="d-flex align-items-center justify-content-center gap-3">
              <div>
                <h2 class="fw-bold mb-0">${amount.toFixed(2)}</h2>
                <span class="badge bg-light text-dark px-3 py-1 border">${fromCurrency}</span>
              </div>
              <h2 class="text-muted mb-0">=</h2>
              <div>
                <h2 class="fw-bold text-primary mb-0">${result.toFixed(2)}</h2>
                <span class="badge bg-primary px-3 py-1">${toCurrency}</span>
              </div>
            </div>
            <div class="mt-2 text-muted small">
              1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}
            </div>
          </div>
        `;
      }
    } catch (error) {
      console.error('Currency conversion failed:', error);
      Swal.fire({ title: 'Error', text: 'Failed to fetch latest currency rates.', icon: 'error' });
    } finally {
      convertBtn.innerHTML = `<i class="fa-solid fa-calculator"></i> Convert`;
      convertBtn.disabled = false;
    }
  });
  if (swapBtn) {
    swapBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const temp = fromSelect.value;
      fromSelect.value = toSelect.value;
      toSelect.value = temp;
       
      if (amountInput.value) {
        convertBtn.click();
      }
    });
  }
}

// details suntimes
async function renderSunTimes(state) {

  const country = state.selectedCountry;
  const countryDetails = state.selectedCountryDetails;
  if (!country || !countryDetails) return;
  const cityName = state.selectedCity || countryDetails.capital?.[0] || country.name;

  const headerBadge = document.querySelector('.current-selection-badge');
  if (headerBadge) {
    const code = country.code.toLowerCase();
    headerBadge.innerHTML = `
      <img src="https://flagcdn.com/w40/${code}.png" alt="${country.name}" class="selection-flag">
      <span>${country.name}</span>
      <span class="selection-city">• ${cityName}</span>
    `;
  }
  const sunLocationTitle = document.querySelector('.sun-location h2');
  if (sunLocationTitle) {
    sunLocationTitle.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${cityName}`;
  }
  const dateDisplay = document.querySelector('.sun-date-display .date');
  const dayDisplay = document.querySelector('.sun-date-display .day');
  if (dateDisplay && dayDisplay) {
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    dayDisplay.textContent = today.toLocaleDateString('en-US', { weekday: 'long' });
  }
  const lat = countryDetails.latlng?.[0] || 30.0444;
  const lng = countryDetails.latlng?.[1] || 31.2357;

  try {
    const response = await fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0`);
    const result = await response.json();

    if (result.status !== 'OK') throw new Error('Sun times API error');
    const data = result.results;
    const formatTime = (isoString) => {
      return new Date(isoString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    };

  
    const updateCardTime = (cardClass, timeValue) => {
      const timeElement = document.querySelector(`.sun-time-card.${cardClass} .time`);
      if (timeElement) timeElement.textContent = timeValue;
    };

    updateCardTime('dawn', formatTime(data.civil_twilight_begin));
    updateCardTime('sunrise', formatTime(data.sunrise));
    updateCardTime('noon', formatTime(data.solar_noon));
    updateCardTime('sunset', formatTime(data.sunset));
    updateCardTime('dusk', formatTime(data.civil_twilight_end));

    const seconds = data.day_length;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const dayLengthString = `${hours}h ${minutes}m`;

    updateCardTime('daylight', dayLengthString);

    const statsValues = document.querySelectorAll('.day-length-stats .day-stat .value');
    const progressFill = document.querySelector('.day-progress-fill');

    if (statsValues.length >= 3) {
      const totalSecondsInDay = 24 * 3600;
      const percent = ((seconds / totalSecondsInDay) * 100).toFixed(1);

      const darkSeconds = totalSecondsInDay - seconds;
      const darkHours = Math.floor(darkSeconds / 3600);
      const darkMinutes = Math.floor((darkSeconds % 3600) / 60);
      const darknessString = `${darkHours}h ${darkMinutes}m`;
      statsValues[0].textContent = dayLengthString;
      statsValues[1].textContent = `${percent}%`;
      statsValues[2].textContent = darknessString;
      if (progressFill) {
        progressFill.style.width = `${percent}%`;
      }
    }

  } catch (error) {
    console.error('Failed to update Sun Times:', error);
  }
}

// details header update
function updateAllHeaders(state) {
  const country = state.selectedCountry;
  const details = state.selectedCountryDetails;
  if (!country || !details) return;

  const capital = state.selectedCity || details.capital || 'N/A';
  const flagUrl = `https://flagcdn.com/w40/${country.code.toLowerCase()}.png`;

  document.querySelectorAll('.view-header-selection').forEach(header => {
    const flagImg = header.querySelector('.selection-flag');
    const citySpan = header.querySelector('.selection-city');
    const yearSpan = header.querySelector('.selection-year');

    if (flagImg) {
      flagImg.src = flagUrl;
      flagImg.alt = country.name;
    }
    if (citySpan) citySpan.textContent = `• ${capital}`;
    if (yearSpan) yearSpan.textContent = state.selectedYear;
  });
}

// details navigation setup

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-view]');
  const views = document.querySelectorAll('.view');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');

  const viewInfo = {
    dashboard: { title: 'Dashboard', subtitle: 'Welcome back! Ready to plan your next adventure?' },
    holidays: { title: 'Holidays', subtitle: 'Explore holiday destinations and special dates.' },
    events: { title: 'Events', subtitle: 'Discover upcoming events around the world.' },
    weather: { title: 'Weather', subtitle: 'Check the weather before you travel.' },
    'long-weekends': { title: 'Long Weekends', subtitle: 'Plan your perfect short escapes.' },
    currency: { title: 'Currency', subtitle: 'Compare exchange rates and travel costs.' },
    'sun-times': { title: 'Sun Times', subtitle: 'Find sunrise and sunset times for your destination.' },
    'my-plans': { title: 'My Plans', subtitle: 'Manage your saved travel plans.' }
  };

  function showView(viewName) {
    const target = document.getElementById(`${viewName}-view`);
    if (!target) return;
    views.forEach(v => v.classList.remove('active'));
    navItems.forEach(n => n.classList.remove('active'));
    target.classList.add('active');
    document.querySelector(`.nav-item[data-view="${viewName}"]`)?.classList.add('active');
    if (pageTitle && pageSubtitle) {
      const info = viewInfo[viewName] || viewInfo.dashboard;
      pageTitle.textContent = info.title;
      pageSubtitle.textContent = info.subtitle;
    }
  }

  navItems.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      showView(item.dataset.view);
    });
  });


  const initial = document.querySelector('.nav-item.active')?.dataset.view || 'dashboard';
  showView(initial);
}

async function initApp() {
  await countriesAPI.init();


  const select = document.getElementById('global-country');
  const countries = countriesAPI.getAllCountries();
  select.innerHTML = '<option value="">Select Country</option>';
  countries.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.countryCode;
    opt.textContent = c.name;
    select.appendChild(opt);
  });
     AppState.subscribe(async (state) => {
    if (!state.selectedCountry) return;
    updateDashboardUI(state);
    updateAllHeaders(state);

    await renderHolidays(state);
    await renderEvents(state);
    await renderWeather(state);
    await renderLongWeekends(state);
    await renderSunTimes(state);
  
  }); 
 

  select.addEventListener('change', async (e) => {
    const code = e.target.value;
    if (!code) return;
   const details = await countriesAPI.getCountryDetails(code);
    if (details) {
      const name = e.target.options[e.target.selectedIndex].textContent;
      AppState.setCountry({ code, name }, details);
    } else {
      console.warn('تفاصيل الدولة غير موجودة');
    }
  });

const savedCountry = JSON.parse(localStorage.getItem('wanderlust_last_country'));
const defaultCode = savedCountry?.code || 'EG';
const defaultName = savedCountry?.name || 'Egypt';

select.value = defaultCode;
const defaultDetails = await countriesAPI.getCountryDetails(defaultCode);
if (defaultDetails) {
  AppState.setCountry({ code: defaultCode, name: defaultName }, defaultDetails);
}

 

  const searchBtn = document.getElementById('global-search-btn');
if (searchBtn) {
  searchBtn.addEventListener('click', async () => { 
    const select = document.getElementById('global-country');
    if (!select) return;

    const code = select.value;
    if (!code) {
      alert('Please select a country first.');
      return;
    }
    const details = await countriesAPI.getCountryDetails(code);
    if (details) {
      const name = select.options[select.selectedIndex].textContent;
      AppState.setCountry({ code, name }, details);

      const dashboardNav = document.querySelector('.nav-item[data-view="dashboard"]');
      if (dashboardNav) dashboardNav.click();
    }
  });
}
  
  setupNavigation();
}

function bindSaveEvents() {

  const saveButtons = document.querySelectorAll('.holiday-action-btn, .event-card-save, .lw-card-save');
  
  saveButtons.forEach(btn => {

    btn.replaceWith(btn.cloneNode(true));
  });

 document.querySelectorAll('.holiday-action-btn, .event-card-save, .lw-card-save').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const button = e.currentTarget;
    const icon = button.querySelector('i');
    let planType = 'Holiday';
    if (button.classList.contains('lw-card-save')) {
      planType = 'LongWeekend';
    } else if (button.classList.contains('event-card-save')) {
      planType = 'Event';
    }

    const planData = {
      id: button.getAttribute('data-id'),
      name: button.getAttribute('data-name'),
      date: button.getAttribute('data-date') || 'N/A',
      type: planType
    };

    const isSaved = plansManager.savePlan(planData);
    if (isSaved) {
      if (icon) icon.className = 'fa-solid fa-heart text-danger';
      Swal.fire({ title: 'Saved!', text: `"${planData.name}" added to your plans.`, icon: 'success', timer: 1500, showConfirmButton: false });
      renderMyPlans();
    } else {
      Swal.fire({ title: 'Already Saved', text: 'This item is already in your plans.', icon: 'info', timer: 1500, showConfirmButton: false });
    }
  });
});
}

function renderMyPlans() {
  const container = document.getElementById('plans-content');
  if (!container) return;

  const plans = plansManager.getAllPlans();

  // تحديث العدادات
  const allCount = plans.length;
  const holidayCount = plans.filter(p => p.type === 'Holiday').length;
  const eventCount = plans.filter(p => p.type === 'Event').length;
  const lwCount = plans.filter(p => p.type === 'LongWeekend').length;

  document.getElementById('filter-all-count') && (document.getElementById('filter-all-count').textContent = allCount);
  document.getElementById('filter-holiday-count') && (document.getElementById('filter-holiday-count').textContent = holidayCount);
  document.getElementById('filter-event-count') && (document.getElementById('filter-event-count').textContent = eventCount);
  document.getElementById('filter-lw-count') && (document.getElementById('filter-lw-count').textContent = lwCount);

  // ✅ ربط زرار Clear All
  const clearAllBtn = document.getElementById('clear-all-plans-btn');
  if (clearAllBtn) {
    clearAllBtn.onclick = () => {
      if (plans.length === 0) return;
      Swal.fire({
        title: 'Clear all plans?',
        text: 'This will remove all your saved plans permanently.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, clear all',
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          plansManager.clearAll();
          renderMyPlans();
          Swal.fire({ title: 'Cleared!', icon: 'success', timer: 1000, showConfirmButton: false });
        }
      });
    };
  }

  if (!plans || plans.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
        <h3>No Saved Plans Yet</h3>
        <p>Start exploring and save holidays, events, or long weekends you like!</p>
        <button class="btn-primary" id="start-exploring-btn">
          <i class="fa-solid fa-compass"></i> Start Exploring
        </button>
      </div>`;
    return;
  }

  const typeIcons = { Holiday: 'fa-calendar-check', Event: 'fa-ticket', LongWeekend: 'fa-umbrella-beach' };

  container.innerHTML = '';
  plans.forEach(plan => {
    const card = document.createElement('div');
    card.className = 'plan-card';
    card.innerHTML = `
      <div class="plan-card-icon"><i class="fa-solid ${typeIcons[plan.type] || 'fa-heart'}"></i></div>
      <div class="plan-card-info">
        <span class="plan-card-type">${plan.type}</span>
        <h4>${plan.name}</h4>
        <span class="plan-card-date"><i class="fa-regular fa-calendar"></i> ${plan.date}</span>
      </div>
      <button class="plan-card-delete" data-id="${plan.id}">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('.plan-card-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      plansManager.deletePlan(id);
      renderMyPlans();
      Swal.fire({ title: 'Deleted', text: 'Plan removed.', icon: 'warning', timer: 1000, showConfirmButton: false });
    });
  });
}
document.addEventListener('DOMContentLoaded', () => {
   if (typeof plansManager !== 'undefined' && typeof plansManager.updateBadgeCount === 'function') {
    plansManager.updateBadgeCount();
  }
  renderMyPlans();
 
  setupCurrencyConverter();
});


  initApp();