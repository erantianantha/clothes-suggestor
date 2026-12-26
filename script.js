import { findClinics, clearClinics } from "./clinics.js";
import { forecast, styleFor } from "./outfit.js";
import { illustrate } from "./art.js";
const el = (id) => document.getElementById(id);
const node = (tag, text) => {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
};
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("daywear-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem("daywear-" + key, JSON.stringify(value));
  } catch {}
}
let fahrenheit = read("unit", false),
  occasion = read("occasion", "Casual"),
  days = [],
  index = 0,
  place,
  request = 0;
const temp = (n) =>
  Math.round(fahrenheit ? n * 1.8 + 32 : n) + "°" + (fahrenheit ? "F" : "C");
const date = (day, opts) =>
  new Date(day.date + "T12:00:00Z").toLocaleDateString("en-GB", {
    ...opts,
    timeZone: "UTC",
  });
function render() {
  el("unit").textContent = fahrenheit ? "°F → °C" : "°C → °F";
  if (!days.length) return;
  el("planner").hidden = false;
  el("place").textContent = place.name;
  for (const b of el("occasion").children)
    b.setAttribute("aria-pressed", b.textContent === occasion);
  el("days").replaceChildren(
    ...days.map((day, i) => {
      const btn = node("button", "");
      btn.append(
        node(
          "span",
          i === 0 ? "Today" : date(day, { weekday: "short", day: "numeric" }),
        ),
        node("b", temp(day.high)),
        node("small", styleFor(day, occasion).condition),
      );
      btn.setAttribute("aria-pressed", i === index);
      btn.onclick = () => {
        index = i;
        render();
        el("days").children[i].focus({ preventScroll: true });
      };
      return btn;
    }),
  );
  const day = days[index],
    look = styleFor(day, occasion);
  el("day").textContent =
    date(day, { weekday: "long", day: "numeric", month: "long" }) +
    " / " +
    occasion;
  el("headline").textContent = look.cold
    ? "Bundle up"
    : look.wet
      ? "Rain ready"
      : look.hot
        ? "Light & breezy"
        : "Easy layers";
  el("weather").textContent =
    look.condition +
    " · " +
    temp(day.low) +
    " – " +
    temp(day.high) +
    " · Precip. " +
    day.rain +
    "% · Wind " +
    Math.round(day.wind) +
    " km/h";
  el("art").innerHTML = illustrate(look);
  el("items").replaceChildren(
    ...Object.entries({
      Top: look.top,
      Bottom: look.bottom,
      Shoes: look.shoes,
      Layer: look.layer,
      Extra: look.extra,
    })
      .filter(([, v]) => v)
      .map(([label, value]) => {
        const li = node("li", "");
        li.append(node("span", label), node("b", value));
        return li;
      }),
  );
  el("tip").textContent = look.tip;
}
el("unit").onclick = () => {
  fahrenheit = !fahrenheit;
  save("unit", fahrenheit);
  render();
};
for (const button of el("occasion").children)
  button.onclick = () => {
    occasion = button.textContent;
    save("occasion", occasion);
    render();
  };
el("pack").onclick = () => {
  el("trip").textContent = place.name + " / " + occasion;
  const items = new Set();
  for (const day of days) {
    const { top, bottom, shoes, layer, extra } = styleFor(day, occasion);
    for (const item of [top, bottom, shoes, layer, extra])
      if (item) items.add(item);
  }
  const trip = JSON.stringify([place.name, days[0].date, occasion]);
  const last = read("pack", {});
  const packed = new Set(last.trip === trip ? last.items : []);
  el("list").replaceChildren(
    ...[...items].map((item) => {
      const label = node("label", ""),
        box = document.createElement("input");
      box.type = "checkbox";
      box.checked = packed.has(item);
      box.onchange = () => {
        if (box.checked) packed.add(item);
        else packed.delete(item);
        save("pack", { trip, items: [...packed] });
      };
      label.append(box, node("span", item));
      return label;
    }),
  );
  el("bag").showModal();
};
el("close").onclick = () => el("bag").close();
el("print").onclick = () => window.print();
function start(message) {
  el("status").textContent = message;
  el("matches").replaceChildren();
  el("retry").hidden = true;
  return ++request;
}
async function json(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw Error();
  return res.json();
}
function failed(id, fn) {
  if (id !== request) return;
  el("status").textContent =
    "Could not load weather data. Check your connection and try again.";
  el("retry").hidden = false;
  el("retry").onclick = fn;
}
async function load(p, remember = false) {
  if (remember) findClinics(p);
  const id = start("Getting the forecast for " + p.name + "…");
  try {
    const params = new URLSearchParams({
      latitude: p.latitude,
      longitude: p.longitude,
      daily:
        "weather_code,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max",
      timezone: "auto",
      forecast_days: "5",
    });
    const result = forecast(
      await json("https://api.open-meteo.com/v1/forecast?" + params),
    );
    if (id !== request) return;
    place = p;
    days = result;
    index = 0;
    if (remember) save("city", place);
    el("status").textContent = "";
    el("city").value = "";
    render();
  } catch {
    failed(id, () => load(p, remember));
  }
}
async function search() {
  const query = el("city").value.trim();
  const id = start("Looking for cities…");
  if (query.length < 2) {
    el("status").textContent = "Enter at least two letters.";
    return;
  }
  try {
    const { results = [] } = await json(
      "https://geocoding-api.open-meteo.com/v1/search?count=6&name=" +
        encodeURIComponent(query),
    );
    if (id !== request) return;
    el("status").textContent = results.length
      ? "Choose your city above."
      : "No city found. Try another spelling.";
    for (const r of results) {
      const name = [
        ...new Set([r.name, r.admin1, r.country].filter(Boolean)),
      ].join(", ");
      const b = node("button", name);
      b.onclick = () =>
        load({ name, latitude: r.latitude, longitude: r.longitude }, true);
      el("matches").append(b);
    }
    el("matches").firstElementChild?.focus({ preventScroll: true });
  } catch {
    failed(id, search);
  }
}
el("search").onsubmit = (e) => {
  e.preventDefault();
  search();
};
el("city").oninput = () => start("");
el("locate").onclick = () => {
  clearClinics();
  const id = start("Finding your location…");
  function denied() {
    if (id === request)
      el("status").textContent =
        "Location unavailable. Allow access or search for a city.";
  }
  if (!navigator.geolocation) return denied();
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (id !== request) return;
      findClinics({
        name: "your location",
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
      load({
        name: "Current location",
        latitude: coords.latitude.toFixed(2),
        longitude: coords.longitude.toFixed(2),
      });
    },
    denied,
    { timeout: 10000 },
  );
};
render();
load(
  read("city", { name: "Bengaluru, India", latitude: 12.97, longitude: 77.59 }),
);
