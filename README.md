# 🌍 Wanderlust — Your Digital Travel Companion

> "The world is a book, and those who do not travel read only one page."

Wanderlust is a travel-planning web app that helps users explore any destination in the world from a single place: check its public holidays, discover upcoming events, see the weather forecast, convert currencies, and plan an entire trip — all without needing to open five different websites.

Built as an applied project to deepen understanding of **core JavaScript (Vanilla JS)** using an **Object-Oriented Programming** approach, real-world **REST API** integration, and framework-free **state management**.

---

## ✨ Core Idea

The user selects a **country**, **city**, and **year** from a central Dashboard, and based on that selection, every page in the app updates automatically:

| Page | Purpose |
|---|---|
| 🏠 **Dashboard** | Overview of the selected country: flag, capital, population, area, languages, currency, bordering countries |
| 📅 **Holidays** | All official public holidays for the country, with type and date |
| 🎫 **Events** | Concerts, sports, and cultural events in the selected city, with images and real ticket-purchase links |
| ☀️ **Weather** | Current conditions + 7-day forecast (high/low temperature for each day) |
| 🏖️ **Long Weekends** | Holidays adjacent to weekends, visualized day-by-day |
| 💱 **Currency** | Instant conversion between any two currencies at live exchange rates |
| 🧡 **My Plans** | Any holiday, event, or long weekend the user likes can be saved with one click and revisited later — persisted locally in the browser (LocalStorage), no backend required |

---

## 🛠️ Tools & Technologies Used

### Language & Architecture
- **JavaScript (ES6+ Modules)** — pure Vanilla JS, no libraries or frameworks
- **Object-Oriented Programming (OOP)** — every functional unit is built as an independent class:
  - `ApiService` — base parent class holding shared `fetch` logic (data requests + centralized error handling); all API classes extend it
  - `CountriesAPI`, `HolidaysAPI`, `EventsAPI`, `WeatherAPI`, `CurrencyAPI` — each one is responsible for a single data source (Single Responsibility Principle)
  - `PlansManager` — standalone class managing save/delete operations via LocalStorage
  - `AppState` — a central state object implementing an **Observer/Pub-Sub pattern** (`subscribe` / `notifyListeners`), so any page can register itself to auto-update whenever the selected country changes
- **HTML5 + CSS3** — fully custom design system, no Bootstrap or UI library
- **LocalStorage API** — persists saved travel plans locally without a database

### Front-end Libraries
- **[SweetAlert2](https://sweetalert2.github.io/)** — elegant alert and confirmation dialogs (save/delete/confirmations)
- **[Font Awesome](https://fontawesome.com/)** — icons used throughout the app

### External APIs Used

| API | Purpose | Notes |
|---|---|---|
| [countries.dev](https://countries.dev) | Country data (capital, population, coordinates, languages, currencies...) | Free alternative to `restcountries.com`, adopted after the latter became a paid service |
| [Nager.Date API](https://date.nager.at) | Public holidays + long weekends | Free, no API key required |
| [Open-Meteo](https://open-meteo.com) | Weather forecasts (current + 7-day) | Free, no API key required, high accuracy |
| [Ticketmaster Discovery API](https://developer.ticketmaster.com) | Events and concerts by city | Requires an API key |
| [ExchangeRate API](https://www.exchangerate-api.com) | Live currency exchange rates | Free, daily updates |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | Fallback for fetching country coordinates when the primary source doesn't provide them | Fallback only |

---

## 🏗️ Architecture

```
src/js/
  ├── main.js                  ← Entry point: all render functions and event bindings
  ├── state/
  │   └── AppState.js          ← Central state + Observer system (subscribe/notify)
  ├── services/                ← Data layer — no HTML logic inside
  │   ├── ApiService.js        ← Parent class: shared fetch logic + error handling
  │   ├── CountriesAPI.js
  │   ├── HolidaysAPI.js
  │   ├── EventsAPI.js
  │   ├── WeatherAPI.js
  │   └── CurrencyAPI.js
  ├── managers/
  │   └── PlansManager.js      ← LocalStorage save/delete management
  └── data/
      └── countries.json       ← Base country list (code + name)
```


### Data Flow

```
User selects a country
        ↓
CountriesAPI.getCountryDetails(code)
        ↓
AppState.setCountry(country, details)
        ↓
notifyListeners() → triggers every registered render function
        ↓
Each page (Dashboard, Holidays, Events, Weather...) fetches its own
data and updates itself accordingly
```

---

## 🎯 Bonus Features

- ✅ **Full OOP** — Inheritance (every API class extends `ApiService`), Encapsulation (each class owns its data logic)
- ✅ **Comprehensive error handling** — every API call is wrapped in `try/catch`, with clear user-facing messages instead of the app breaking silently
- ✅ **Unified save system** — a single Save-button pattern powers three different content types (Holidays, Events, Long Weekends)
- ✅ **Smart fallback strategy** — if a primary data source goes down or changes (as happened with `restcountries.com`), the app automatically falls back to an alternative without breaking
- ✅ **Persisted last selection** — the last selected country is remembered via LocalStorage, so it's restored automatically on page refresh

---
