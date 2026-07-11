export class ApiService {
 async fetchData(url, options = {}) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error('Fetch failed:', error.message);
    throw error; 
  }
}
}