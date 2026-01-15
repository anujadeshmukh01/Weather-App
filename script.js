const apiKey = "23f8cb6998cab5bee0699a3e64eb340d";
const cards = document.getElementById("cards");

// 🔢 Search count
const searchCount = {};

// ✅ NORMALIZE CITY (ALIAS FIX)
function normalizeCity(city) {
    const c = city.trim().toLowerCase();

    // Bangalore aliases
    if (["bangalore", "bengaluru", "banglore", "bangaluru"].includes(c)) {
        return "bangalore";
    }

    return c;
}

// Convert degree to direction
function getWindDirection(deg) {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return directions[Math.round(deg / 45) % 8];
}

/* LOAD WEATHER */
async function loadWeather(city, card) {

    const key = normalizeCity(city);
    searchCount[key] = (searchCount[key] || 0) + 1;

    removeHighlights();
    card.classList.add("highlight");
    card.innerHTML = `<h3>${city}</h3><p>Loading...</p>`;

    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const data = await res.json();

        if (data.cod !== 200) {
            card.innerHTML = `<h3>${city}</h3><p>❌ City not found</p>`;
            return false;
        }

        const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        const windDir = getWindDirection(data.wind.deg);

        card.innerHTML = `
            <h3>${data.name}</h3>
            <p><strong>🔍 Searched:</strong> ${searchCount[key]} times</p>
            <p><img src="${iconUrl}" class="weather-icon"> ${data.weather[0].description}</p>
            <p>🌡 Temp: ${data.main.temp} °C</p>
            <p>💧 Humidity: ${data.main.humidity}%</p>
            <p>💨 Wind: ${data.wind.speed} m/s (${windDir})</p>
        `;

        setTimeout(() => card.classList.remove("highlight"), 3000);
        return true;

    } catch {
        card.innerHTML = `<h3>${city}</h3><p>⚠ Error</p>`;
        return false;
    }
}

/* SEARCH CITY */
async function searchCity() {
    const input = document.getElementById("searchCity");
    const city = input.value.trim();
    if (!city) return;

    const cityKey = normalizeCity(city);

    // 🔍 Check existing card using normalized city
    let existing = [...cards.children].find(
        c => normalizeCity(c.dataset.city) === cityKey
    );

    // ✅ If already present → highlight & update
    if (existing) {
        scrollToCard(existing);
        await loadWeather(existing.dataset.city, existing);
        input.value = "";
        return;
    }

    // ❌ Limit cards
    if (cards.children.length >= 15) {
        alert("Maximum 15 cities allowed!");
        return;
    }

    // ➕ Create new card
    const card = document.createElement("div");
    card.className = "card";

    // Store normalized city internally
    card.dataset.city = cityKey;

    card.onclick = () => loadWeather(city, card);

    const success = await loadWeather(city, card);
    if (!success) return;

    cards.appendChild(card);
    scrollToCard(card);
    input.value = "";
}

/* SLIDER */
function slideLeft() {
    cards.scrollBy({ left: -280, behavior: "smooth" });
}

function slideRight() {
    cards.scrollBy({ left: 280, behavior: "smooth" });
}

function scrollToCard(card) {
    cards.scrollTo({ left: card.offsetLeft - 10, behavior: "smooth" });
}

function removeHighlights() {
    document.querySelectorAll(".card").forEach(c =>
        c.classList.remove("highlight")
    );
}

/* PRELOAD DEFAULT CARDS */
window.addEventListener("load", () => {
    ["Mumbai", "Delhi", "Pune", "Bangalore"].forEach(city => {
        const key = normalizeCity(city);
        const card = [...cards.children].find(c => normalizeCity(c.dataset.city) === key);
        if (card) loadWeather(city, card);
    });
});
