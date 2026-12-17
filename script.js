
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const status = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const searchBtn = document.getElementById("searchBtn");

// Weather condition
function getCondition(code) {
    const conditions = {
        0: "Clear",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Cloudy",
        45: "Fog",
        48: "Fog",
        51: "Drizzle",
        53: "Drizzle",
        55: "Drizzle",
        61: "Rain",
        63: "Rain",
        65: "Heavy Rain",
        71: "Snow",
        73: "Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Rain Showers",
        82: "Heavy Rain Showers",
        95: "Thunderstorm"
    };

    return conditions[code] || "Weather Condition";
}

// Find city
async function findCity(name) {
    const url = "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    const res = await fetch(url);

    if (!res.ok) throw new Error("Network problem. Try again.");

    const data = await res.json();

    if (!data.results || !data.results.length) {
        throw new Error("City not found!");
    }

    return data.results[0];
}

// Get weather
async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=5&timezone=auto`;

    const res = await fetch(url);

    if (!res.ok) throw new Error("Network problem. Try again.");

    return await res.json();
}

// Display weather
function showWeather(city, data) {

    currentWeather.textContent = "";

    const heading = document.createElement("h2");
    heading.textContent = city.name + ", " + (city.country || "");

    const temp = document.createElement("h1");
    temp.textContent = data.current.temperature_2m + " °C";

    const condition = document.createElement("p");
    condition.textContent = getCondition(data.current.weather_code);

    currentWeather.append(heading, temp, condition);

    forecast.textContent = "";

    for (let i = 0; i < 5; i++) {

        const card = document.createElement("div");
        card.className = "weather-card";

        const date = document.createElement("h3");
        date.textContent = new Date(data.daily.time[i])
            .toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric"
            });

        const weather = document.createElement("p");
        weather.textContent = getCondition(data.daily.weather_code[i]);

        const max = document.createElement("p");
        max.textContent = "Max: " + data.daily.temperature_2m_max[i] + " °C";

        const min = document.createElement("p");
        min.textContent = "Min: " + data.daily.temperature_2m_min[i] + " °C";

        card.append(date, weather, max, min);
        forecast.appendChild(card);
    }
}

// Search button
form.addEventListener("submit", async function(e) {

    e.preventDefault();

    const name = cityInput.value.trim();

    if (!name) {
        status.textContent = "Please enter city name!";
        return;
    }

    searchBtn.disabled = true;
    status.textContent = "Loading...";
    currentWeather.textContent = "";
    forecast.textContent = "";

    try {
        const city = await findCity(name);
        const data = await getWeather(city.latitude, city.longitude);

        showWeather(city, data);

        status.textContent = "Weather loaded successfully!";

        localStorage.setItem("lastCity", name);

    } catch (error) {
        status.textContent = error.message;
    }

    searchBtn.disabled = false;
});

// Remember last city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    form.requestSubmit();
}
