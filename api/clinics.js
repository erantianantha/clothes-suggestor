// Accept only numeric coordinates. The upstream query and radius are fixed.
export default async function clinics(req, res) {
  const fail = (code) => {
    res.statusCode = code;
    res.end();
  };
  if (req.method !== "GET") return fail(405);
  const params = new URL(req.url, "https://localhost").searchParams;
  const point = ["lat", "lon"].map((key) => params.get(key));
  if (
    point.some(
      (v, i) => !v || !Number.isFinite(+v) || Math.abs(+v) > [90, 180][i],
    )
  )
    return fail(400);
  const centre = point.map((v) => Number(v).toFixed(2)).join(",");
  const query =
    '[out:json][timeout:12];(nwr["amenity"~"^(clinic|doctors|hospital)$"](around:6000,' +
    centre +
    ');nwr["healthcare"~"^(clinic|doctor|hospital)$"](around:6000,' +
    centre +
    "););out center;";
  try {
    const response = await fetch(
      "https://overpass-api.de/api/interpreter?data=" +
        encodeURIComponent(query),
      {
        headers: {
          "User-Agent":
            "Daywear/1.0 (https://github.com/erantianantha/clothes-suggestor)",
        },
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) throw Error();
    const data = await response.json();
    if (data.remark || !Array.isArray(data.elements)) throw Error();
    const places = [];
    for (const { tags: t, lat, lon, center } of data.elements) {
      const name = t?.name || t?.["name:en"];
      const latitude = lat ?? center?.lat,
        longitude = lon ?? center?.lon;
      if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude))
        continue;
      const kind =
        t.amenity === "hospital" || t.healthcare === "hospital"
          ? "Hospital"
          : t.amenity === "doctors" || t.healthcare === "doctor"
            ? "Doctor"
            : "Clinic";
      places.push({
        name,
        latitude,
        longitude,
        kind,
        address:
          t["addr:full"] ||
          ["addr:housenumber", "addr:street", "addr:suburb", "addr:city"]
            .map((k) => t[k])
            .filter(Boolean)
            .join(", "),
        phone: t.phone || t["contact:phone"],
      });
    }
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "public, s-maxage=3600, max-age=300");
    res.end(JSON.stringify(places));
  } catch {
    fail(502);
  }
}
