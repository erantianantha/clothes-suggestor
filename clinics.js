const el = (id) => document.getElementById(id);
const node = (tag, text) => {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
};
function distance(a, b) {
  const rad = Math.PI / 180;
  const x =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, x)));
}
let current;
export function clearClinics() {
  current?.abort();
  el("kind").onchange = null;
  el("kind").value = "All";
  el("care").hidden = true;
  el("nearby").replaceChildren();
  el("careMap").removeAttribute("href");
  el("careRetry").onclick = null;
}
export async function findClinics(point) {
  clearClinics();
  current = new AbortController();
  const { signal } = current;
  const lat = point.latitude.toFixed(2),
    lon = point.longitude.toFixed(2);
  el("care").hidden = false;
  el("careTitle").textContent = "Care near " + point.name;
  el("careMap").href =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("clinics near " + lat + "," + lon);
  el("careStatus").textContent = "Looking for nearby clinics and hospitals…";
  el("careRetry").hidden = true;
  try {
    const res = await fetch("/api/clinics?lat=" + lat + "&lon=" + lon, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(18000)]),
    });
    if (!res.ok) throw Error();
    const rows = await res.json();
    if (signal.aborted) return;
    const seen = new Set();
    const places = rows
      .map((p) => ({ ...p, km: distance(point, p) }))
      .filter((p) => p.km <= 5)
      .sort((a, b) => a.km - b.km)
      .filter((p) => {
        const key =
          p.name.toLowerCase() + p.latitude.toFixed(3) + p.longitude.toFixed(3);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    const update = () => {
      const kind = el("kind").value;
      const visible = places
        .filter((p) => kind === "All" || kind === p.kind)
        .slice(0, 6);
      el("careStatus").textContent = visible.length
        ? "Closest mapped results within 5 km · Approximate straight-line distances"
        : "No matching listings within 5 km. Try another category or open Maps.";
      el("nearby").replaceChildren(
        ...visible.map((p) => {
          const card = node("div", "");
          card.append(
            node("small", p.kind + " · " + p.km.toFixed(1) + " km"),
            node("h3", p.name),
          );
          if (p.address) card.append(node("p", p.address));
          const map = node("a", "Directions ↗");
          map.href =
            "https://www.google.com/maps/dir/?api=1&destination=" +
            p.latitude +
            "," +
            p.longitude;
          map.target = "_blank";
          map.rel = "noopener noreferrer";
          card.append(map);
          const phone = p.phone?.split(";")[0].replace(/[\s()-]/g, "");
          if (/^\+?\d{6,15}$/.test(phone)) {
            const link = node("a", "Call " + phone);
            link.href = "tel:" + phone;
            card.append(link);
          }
          return card;
        }),
      );
    };
    el("kind").onchange = update;
    update();
  } catch {
    if (signal.aborted) return;
    el("careStatus").textContent =
      "Clinic listings unavailable. Try again or search in Maps.";
    el("careRetry").hidden = false;
    el("careRetry").onclick = () => findClinics(point);
  }
}
