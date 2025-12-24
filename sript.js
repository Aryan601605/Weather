// API Key - REPLACE WITH YOUR OWN
const apiKey = 'YOUR_API_KEY_HERE';

// DOM Elements
const elements = {
    searchForm: document.getElementById('search-form'),
    cityInput: document.getElementById('city-input'),
    geoLocationBtn: document.getElementById('geolocation-btn'),
    currentWeather: document.getElementById('current-weather'),
    forecast: document.getElementById('forecast'),
    loading: document.getElementById('loading'),
    error: document.getElementById('error-message'),
    cityName: document.getElementById('city-name'),
    currentDate: document.getElementById('current-date'),
    weatherIcon: document.getElementById('weather-icon'),
    temperature: document.getElementById('temperature'),
    weatherDesc: document.getElementById('weather-description'),
    feelsLike: document.getElementById('feels-like'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('wind-speed'),
    pressure: document.getElementById('pressure'),
    forecastList: document.getElementById('forecast-list'),
    unitCelsius: document.getElementById('unit-celsius'),
    unitFahrenheit: document.getElementById('unit-fahrenheit'),
};

// State
let currentUnit = 'metric'; // 'metric' for Celsius, 'imperial' for Fahrenheit

// Event Listeners
elements.searchForm.addEventListener('submit', handleSearch);
elements.geoLocationBtn.addEventListener('click', handleGeolocation);
elements.unitCelsius.addEventListener('click', () => switchUnit('metric'));
elements.unitFahrenheit.addEventListener('click', () => switchUnit('imperial'));

// Format current date
function getFormattedDate() {
    return new Date().toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Update body class based on weather condition and time
function updateBackground(weatherId, sunrise, sunset) {
    const now = Math.floor(Date.now() / 1000);
    const isDaytime = now > sunrise && now < sunset;
    const body = document.body;

    // Reset classes
    body.className = '';

    // Check if it's night
    if (!isDaytime) {
        body.classList.add('night');
        return;
    }

    // Apply weather-based background
    if (weatherId >= 200 && weatherId < 300) {
        body.classList.add('rain'); // Thunderstorm
    } else if (weatherId >= 300 && weatherId < 400) {
        body.classList.add('rain'); // Drizzle
    } else if (weatherId >= 500 && weatherId < 600) {
        body.classList.add('rain'); // Rain
    } else if (weatherId >= 600 && weatherId < 700) {
        body.classList.add('snow'); // Snow
    } else if (weatherId >= 700 && weatherId < 800) {
        body.classList.add('mist'); // Atmosphere (Mist, Fog, etc.)
    } else if (weatherId === 800) {
        body.classList.add('clear'); // Clear
    } else if (weatherId > 800) {
        body.classList.add('clouds'); // Clouds
    }
}

// Switch between Celsius and Fahrenheit
function switchUnit(unit) {
    if (currentUnit === unit) return;
    
    currentUnit = unit;
    
    // Update active button state
    elements.unitCelsius.classList.toggle('active', unit === 'metric');
    elements.unitFahrenheit.classList.toggle('active', unit === 'imperial');
    
    // Re-fetch data with new units
    const currentCity = elements.cityName.textContent;
    if (currentCity !== '--') {
        getWeatherData(currentCity);
    }
}

// Fetch weather data
async function getWeatherData(query, isCoords = false) {
    showLoading();
    hideError();
    
    let apiUrl;
    if (isCoords) {
        const [lat, lon] = query;
        apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${apiKey}`;
    } else {
        apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${query}&units=${currentUnit}&appid=${apiKey}`;
    }

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('City not found');
        
        const currentData = await response.json();
        
        // Get forecast data
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${currentData.coord.lat}&lon=${currentData.coord.lon}&units=${currentUnit}&appid=${apiKey}`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        
        displayWeatherData(currentData, forecastData);
    } catch (error) {
        showError(error.message);
    }
}

// Display weather data
function displayWeatherData(currentData, forecastData) {
    // Update current weather
    elements.cityName.textContent = `${currentData.name}, ${currentData.sys.country}`;
    elements.currentDate.textContent = getFormattedDate();
    elements.weatherIcon.src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`;
    elements.weatherIcon.alt = currentData.weather[0].description;
    elements.temperature.textContent = `${Math.round(currentData.main.temp)}°${currentUnit === 'metric' ? 'C' : 'F'}`;
    elements.weatherDesc.textContent = currentData.weather[0].description;
    elements.feelsLike.textContent = `${Math.round(currentData.main.feels_like)}°${currentUnit === 'metric' ? 'C' : 'F'}`;
    elements.humidity.textContent = `${currentData.main.humidity}%`;
    elements.windSpeed.textContent = `${Math.round(currentData.wind.speed)} ${currentUnit === 'metric' ? 'm/s' : 'mph'}`;
    elements.pressure.textContent = `${currentData.main.pressure} hPa`;

    // Update forecast
    displayForecast(forecastData);

    // Update background
    updateBackground(
        currentData.weather[0].id,
        currentData.sys.sunrise,
        currentData.sys.sunset
    );

    // Show sections
    hideLoading();
    elements.currentWeather.classList.remove('hidden');
    elements.forecast.classList.remove('hidden');
}

// Display 5-day forecast
function displayForecast(forecastData) {
    // Filter to get one entry per day (around 12:00)
    const dailyForecast = forecastData.list.filter(item => 
        item.dt_txt.includes('12:00:00')
    ).slice(0, 5);

    elements.forecastList.innerHTML = dailyForecast.map(day => `
        <div class="forecast-day">
            <div class="forecast-date">${new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })}</div>
            <img class="forecast-icon" src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="${day.weather[0].description}">
            <div class="forecast-temp">${Math.round(day.main.temp)}°${currentUnit === 'metric' ? 'C' : 'F'}</div>
            <div class="forecast-desc">${day.weather[0].description}</div>
        </div>
    `).join('');
}

// Event handlers
function handleSearch(e) {
    e.preventDefault();
    const city = elements.cityInput.value.trim();
    if (city) {
        getWeatherData(city);
        elements.cityInput.value = '';
    }
}

function handleGeolocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }

    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            getWeatherData([latitude, longitude], true);
        },
        (error) => {
            showError('Unable to retrieve your location');
        }
    );
}

// UI state functions
function showLoading() {
    elements.loading.classList.remove('hidden');
    elements.currentWeather.classList.add('hidden');
    elements.forecast.classList.add('hidden');
    elements.error.classList.add('hidden');
}

function hideLoading() {
    elements.loading.classList.add('hidden');
}

function showError(message) {
    elements.error.querySelector('p').textContent = message;
    elements.error.classList.remove('hidden');
    elements.currentWeather.classList.add('hidden');
    elements.forecast.classList.add('hidden');
    elements.loading.classList.add('hidden');
}

function hideError() {
    elements.error.classList.add('hidden');
}

// Initialize with a default city
getWeatherData('London');