// Weather Dashboard by Joshua 
const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const WXU = "https://api.open-meteo.com/v1/forecast";

//Icons based on Meteo weather codes
const ICONS = {
  0: "☀️",
  1: "🌤️",
  2: "⛅",
  3: "☁️",
  45: "🌫️",
  48: "🌫️",
  51: "🌦️",
  53: "🌦️",
  55: "🌧️",
  61: "🌧️",
  63: "🌧️",
  65: "🌧️",
  71: "❄️",
  73: "❄️",
  75: "❄️",
  80: "🌦️",
  81: "🌧️",
  82: "⛈️",
  95: "⛈️",
  96: "⛈️",
  99: "⛈️",
};

//Descriptions based on Meteo weather codes
const DESC = {
  0: "Ciel dégagé",
  1: "Peu nuageux",
  2: "Partiellement nuageux",
  3: "Couvert",
  45: "Brouillard",
  48: "Brouillard verglaçant",
  51: "Bruine légère",
  53: "Bruine modérée",
  55: "Bruine dense",
  61: "Pluie légère",
  63: "Pluie modérée",
  65: "Forte pluie",
  71: "Neige légère",
  73: "Neige modérée",
  75: "Forte neige",
  80: "Averses légères",
  81: "Averses",
  82: "Averses violentes",
  95: "Orage",
  96: "Orage avec grêle",
  99: "Orage violent",
};

//Wind directions
const DIRS = [
  "Nord",
  "Nord-Est",
  "Est",
  "Sud-Est",
  "Sud",
  "Sud-Ouest",
  "Ouest",
  "Nord-Ouest",
];

//Days and months in French
const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const MONS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Jun",
  "Jul",
  "Aoû",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];

//Helper functions to simplify code
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toF = (c) => (c * 9) / 5 + 32;
const fmt = (c, u) => Math.round(u === "C" ? c : toF(c)) + "";
const dir = (d) => DIRS[Math.round(d / 45) % 8];
const fmtT = (iso, tz) => {
  try {
    return new Date(iso).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: tz,
    });
  } catch {
    return iso.slice(11, 16);
  }
};

//Unified state object to store all relevant data
const st = {
  unit: "C",
  wx: null,
  hourly: null,
  daily: null,
  city: null,
  coords: null,
  tz: "UTC",
  wind: 0,
  clkTm: null,
};

//Clock update function that also handles timezone changes
function startClock() {
  clearInterval(st.clkTm);
  st.clkTm = setInterval(() => {
    try {
      $("clock-display").textContent = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone: st.tz,
      });
    } catch {
      $("clock-display").textContent = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }, 1000);
}

//UI state management functions
function showLoading(n) {
  $("loading").classList.add("visible");
  $("loadingWord").textContent = n || "Chargement";
  $("dashboard").classList.add("hidden");
  $("empty-state").classList.add("hidden");
  hideErr();
}
//Function to hide loading state 
function hideLoading() {
  $("loading").classList.remove("visible");
}
//Function to show error message
function showErr(m) {
  $("errBar").classList.add("visible");
  $("errMsg").textContent = m;
}
//Function to hide error message
function hideErr() {
  $("errBar").classList.remove("visible");
}
//Function to show the dashboard 
function showBoard() {
  $("dashboard").classList.remove("hidden");
  $("empty-state").classList.add("hidden");
}

//Function to show empty state when no data is available
function showEmpty() {
  $("dashboard").classList.add("hidden");
  $("empty-state").classList.remove("hidden");
}

//API fetch function with timeout and error handling
async function apiFetch(url) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 10000);
  try {
    const r = await fetch(url, { signal: c.signal });
    clearTimeout(t);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  } catch (e) {
    clearTimeout(t);
    throw e.name === "AbortError" ? new Error("Délai dépassé") : e;
  }
}

//Geocoding function to get location data based on user query
async function geocode(q) {
  const d = await apiFetch(
    `${GEO}?name=${encodeURIComponent(q)}&count=5&language=fr&format=json`,
  );
  if (!d.results?.length) throw new Error(`"${q}" introuvable`);
  return d.results;
}

//Async function to handle the search process, including geocoding and fetching weather data
async function search(q) {
  if (!q.trim()) return;
  closeSug();
  showLoading(q);
  try {
    const [loc] = await geocode(q);
    st.city = {
      name: loc.name,
      country: loc.country,
      admin1: loc.admin1,
    };
    st.coords = { lat: loc.latitude, lon: loc.longitude };
    st.tz = loc.timezone || "UTC";
    const p = new URLSearchParams({
      latitude: loc.latitude,
      longitude: loc.longitude,
      timezone: loc.timezone || "UTC",
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover,visibility,uv_index,dew_point_2m",
      hourly: "temperature_2m,weather_code,precipitation_probability",
      daily:
        "temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,precipitation_probability_max",
      forecast_days: 7,
      wind_speed_unit: "kmh",
    });
    const wx = await apiFetch(`${WXU}?${p}`);
    st.wx = wx.current;
    st.hourly = wx.hourly;
    st.daily = wx.daily;
    st.wind = wx.current.wind_direction_10m;
    hideLoading();
    render();
    showBoard();
    const t = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    $("last-updated").textContent = "Mis à jour à " + t;
    $("lastUpd").textContent = "Open-Meteo · " + t;
  } catch (e) {
    hideLoading();
    showErr(
      e.message.includes("introuvable")
        ? e.message
        : e.message.includes("Délai")
          ? "Délai dépassé. Vérifiez votre connexion."
          : "Erreur lors de la récupération des données.",
    );
    if (!st.wx) showEmpty();
    else showBoard();
  }
}

//Main render function to update all UI elements based on the current state
function render() {
  const c = st.wx,
    u = st.unit;
  $("hCity").textContent = st.city.name;
  $("hCtry").textContent = [st.city.admin1, st.city.country]
    .filter(Boolean)
    .join(", ");
  $("hTemp").textContent = fmt(c.temperature_2m, u);
  $("hDeg").textContent = "°" + u;
  $("hIcon").textContent = ICONS[c.weather_code] || "—";
  $("hDesc").textContent = DESC[c.weather_code] || "—";
  $("hFeels").textContent = `Ressenti ${fmt(c.apparent_temperature, u)}°${u}`;
  $("sHum").textContent = c.relative_humidity_2m + "%";
  $("sCloud").textContent = c.cloud_cover + "%";
  $("sUV").textContent = c.uv_index;
  $("bHum").style.width = c.relative_humidity_2m + "%";
  $("bCloud").style.width = c.cloud_cover + "%";
  $("bUV").style.width = clamp((c.uv_index / 11) * 100, 0, 100) + "%";
  $("dWind").textContent = Math.round(c.wind_speed_10m) + " km/h";
  $("dWDir").textContent = dir(c.wind_direction_10m);
  $("dPress").textContent = Math.round(c.surface_pressure) + " hPa";
  $("dVis").textContent = (c.visibility / 1000).toFixed(1) + " km";
  $("dFeels").textContent = fmt(c.apparent_temperature, u) + "°" + u;
  $("dDew").textContent =
    typeof c.dew_point_2m === "number" ? fmt(c.dew_point_2m, u) + "°" + u : "—";
  $("dSR").textContent = fmtT(st.daily.sunrise[0], st.tz);
  $("dSS").textContent = fmtT(st.daily.sunset[0], st.tz);
  $("dCoords").textContent =
    `${st.coords.lat.toFixed(3)}°, ${st.coords.lon.toFixed(3)}°`;
  $("needle").style.transform = `rotate(${st.wind}deg)`;
  $("wSpeed").textContent = Math.round(c.wind_speed_10m);
  $("wDirText").textContent = dir(c.wind_direction_10m);
  renderSun();
  renderHourly();
  renderDaily();
  startClock();
}

//Function to render the sun's position based on sunrise and sunset times
function renderSun() {
  const sr = st.daily.sunrise[0],
    ss = st.daily.sunset[0];
  const srT = new Date(sr).getTime(),
    ssT = new Date(ss).getTime(),
    now = Date.now();
  const t = clamp((now - srT) / (ssT - srT), 0, 1);
  const cx = 14 + 252 * t,
    cy = 80 - Math.sin(Math.PI * t) * 95;
  $("sunArcFill").style.strokeDasharray = `${(t * 320).toFixed(1)},1000`;
  $("sunBall").setAttribute("cx", cx.toFixed(1));
  $("sunBall").setAttribute("cy", cy.toFixed(1));
  $("sunR").textContent = fmtT(sr, st.tz);
  $("sunS").textContent = fmtT(ss, st.tz);
  const dur = Math.round((ssT - srT) / 60000);
  $("sunDur").textContent =
    `${Math.floor(dur / 60)}h${String(dur % 60).padStart(2, "0")}`;
}

//Function to render the hourly forecast for the next 12 hours
function renderHourly() {
  const h = st.hourly,
    u = st.unit,
    now = new Date();
  let si = h.time.findIndex(
    (t) =>
      new Date(t) >=
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        now.getHours(),
      ),
  );
  if (si < 0) si = 0;
  const list = $("hourlyList");
  list.innerHTML = "";
  Array.from({ length: 12 }, (_, i) => si + i).forEach((idx, i) => {
    const hour = new Date(h.time[idx]).getHours(),
      isNow = i === 0,
      pop = h.precipitation_probability[idx];
    const row = document.createElement("div");
    row.className = "hour-row";
    row.innerHTML = `<div class="h-time${isNow ? " now-tag" : ""}">${isNow ? "Mnt." : String(hour).padStart(2, "0") + "h"}</div><div class="h-icon">${ICONS[h.weather_code[idx]] || "—"}</div><div class="h-desc">${DESC[h.weather_code[idx]] || "—"}</div><div class="h-pop">${pop > 20 ? "💧" + pop + "%" : ""}</div><div class="h-temp">${fmt(h.temperature_2m[idx], u)}°</div>`;
    list.appendChild(row);
  });
}

//Function to render the daily forecast for the next 7 days
function renderDaily() {
  const d = st.daily,
    u = st.unit;
  const aMin = Math.min(...d.temperature_2m_min),
    aMax = Math.max(...d.temperature_2m_max),
    rng = aMax - aMin || 1;
  const list = $("dailyList");
  list.innerHTML = "";
  d.time.forEach((t, i) => {
    const date = new Date(t + "T12:00:00");
    const name =
      i === 0
        ? "Aujourd'hui"
        : i === 1
          ? "Demain"
          : DAYS[date.getDay()] +
            " " +
            date.getDate() +
            " " +
            MONS[date.getMonth()];
    const tmin = d.temperature_2m_min[i],
      tmax = d.temperature_2m_max[i],
      pop = d.precipitation_probability_max[i];
    const bl = clamp(((tmin - aMin) / rng) * 100, 0, 100),
      bw = clamp(((tmax - tmin) / rng) * 100, 0, 100);
    const el = document.createElement("div");
    el.className = "day-row";
    el.innerHTML = `<div class="day-name"><span>${name}</span><span>${ICONS[d.weather_code[i]] || ""}</span></div><div class="day-range"><div class="d-min">${fmt(tmin, u)}°</div><div class="d-bar-track"><div class="d-bar-fill" style="left:${bl.toFixed(1)}%;width:${bw.toFixed(1)}%"></div></div><div class="d-max">${fmt(tmax, u)}°</div></div>${pop > 20 ? `<div class="d-pop">💧 ${pop}% de précipitations</div>` : ""}`;
    list.appendChild(el);
  });
}

//Event listeners for unit toggle, search, and quick buttons
$("btnC").addEventListener("click", () => {
  if (st.unit === "C") return;
  st.unit = "C";
  $("btnC").classList.add("on");
  $("btnF").classList.remove("on");
  if (st.wx) render();
});
//Farenheit toggle event listener that updates the state and re-renders 
$("btnF").addEventListener("click", () => {
  if (st.unit === "F") return;
  st.unit = "F";
  $("btnF").classList.add("on");
  $("btnC").classList.remove("on");
  if (st.wx) render();
});
//Event listener for search button to initiate search based on user input
$("go").addEventListener("click", () => search($("q").value));
$("q").addEventListener(
  "keydown",
  (e) => e.key === "Enter" && search($("q").value),
);
//Event listeners for quick search buttons 
$("errClose").addEventListener("click", hideErr);
document.querySelectorAll(".quick-btn").forEach((b) =>
  b.addEventListener("click", () => {
    $("q").value = b.dataset.c;
    search(b.dataset.c);
  }),
);

//Autocomplete functionality with debouncing to limit API calls while typing
let sgTm;
$("q").addEventListener("input", (e) => {
  clearTimeout(sgTm);
  const v = e.target.value.trim();
  if (v.length < 2) {
    closeSug();
    return;
  }
  //Set a timeout to delay the API call until the user stops typing for 300ms
  sgTm = setTimeout(async () => {
    try {
      const rs = await geocode(v);
      const box = $("slist");
      box.innerHTML = "";
      rs.forEach((r) => {
        const el = document.createElement("div");
        el.className = "suggest-item";
        el.innerHTML =
          r.name +
          `<span class="suggest-sub">${[r.admin1, r.country].filter(Boolean).join(", ")}</span>`;
        el.addEventListener("click", () => {
          $("q").value = r.name;
          closeSug();
          search(r.name);
        });
        box.appendChild(el);
      });
      box.classList.add("open");
    } catch {
      closeSug();
    }
  }, 300);
});

//Function to close the autocomplete suggestion list
function closeSug() {
  $("slist").classList.remove("open");
}
//Event listener to close the suggestion list when clicking outside of it
document.addEventListener("click", (e) => {
  if (!e.target.closest(".suggest-wrap")) closeSug();
});

//Attempt to get the user's location using the Geolocation API and fetch weather data based on it or nor
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const { latitude: lat, longitude: lon } = pos.coords;
        showLoading("Position GPS");
        const p = new URLSearchParams({
          latitude: lat,
          longitude: lon,
          timezone: "auto",
          current:
            "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover,visibility,uv_index,dew_point_2m",
          hourly: "temperature_2m,weather_code,precipitation_probability",
          daily:
            "temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,precipitation_probability_max",
          forecast_days: 7,
          wind_speed_unit: "kmh",
        });
        const wx = await apiFetch(`${WXU}?${p}`);
        st.city = { name: "Votre position", country: "GPS", admin1: "" };
        st.coords = { lat, lon };
        st.tz = wx.timezone || "UTC";
        st.wx = wx.current;
        st.hourly = wx.hourly;
        st.daily = wx.daily;
        st.wind = wx.current.wind_direction_10m;
        hideLoading();
        render();
        showBoard();
        $("last-updated").textContent = "Position GPS détectée";
      } catch {
        hideLoading();
        showEmpty();
      }
    },
    () => showEmpty(),
    { timeout: 5000 },
  );
} else {
  showEmpty();
}
