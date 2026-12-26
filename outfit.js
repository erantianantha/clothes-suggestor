export function forecast(data) {
  const daily = data.daily;
  if (!Array.isArray(daily?.time) || daily.time.length !== 5)
    throw Error("Forecast unavailable");
  return daily.time.map((date, i) => {
    const [high, low, rain, wind, code] = [
      "apparent_temperature_max",
      "apparent_temperature_min",
      "precipitation_probability_max",
      "wind_speed_10m_max",
      "weather_code",
    ].map((k) => daily[k]?.[i]);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      ![high, low, rain, wind, code].every(Number.isFinite) ||
      high < low ||
      rain < 0 ||
      rain > 100
    )
      throw Error("Incomplete forecast");
    return { date, high, low, rain, wind, code };
  });
}

export function styleFor({ high, low, rain, wind, code }, occasion) {
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const wet = snow || code >= 51 || rain >= 45;
  const windy = wind >= 30;
  const cold = high < 12 || snow;
  const hot = high >= 26 && !cold;
  const work = occasion === "Work",
    sport = occasion === "Active";
  const condition =
    code >= 95
      ? "Thunderstorms"
      : snow
        ? "Snow"
        : code >= 61
          ? "Rain"
          : code >= 51
            ? "Drizzle"
            : code >= 45
              ? "Fog"
              : code === 3
                ? "Overcast"
                : code >= 1
                  ? "Partly cloudy"
                  : "Clear";
  const top = cold
    ? "Thermal knit"
    : work
      ? hot
        ? "Linen shirt"
        : "Button-down shirt"
      : sport
        ? "Quick-dry tee"
        : hot
          ? "Cotton tee"
          : "Long-sleeve tee";
  const shorts = hot && !work && !wet && low >= 16;
  const bottom = shorts
    ? sport
      ? "Running shorts"
      : "Relaxed shorts"
    : work
      ? "Tailored trousers"
      : sport
        ? "Track pants"
        : cold
          ? "Lined trousers"
          : hot
            ? "Linen trousers"
            : "Straight jeans";
  const shoes = snow
    ? "Insulated boots"
    : wet
      ? "Waterproof shoes"
      : sport
        ? "Running shoes"
        : work
          ? "Loafers"
          : "Low-top sneakers";
  const layer =
    cold || low < 4
      ? wet
        ? "Insulated raincoat"
        : "Winter coat"
      : wet
        ? "Rain jacket"
        : windy
          ? "Windbreaker"
          : low < 16 || high < 21 || high - low >= 10
            ? work
              ? "Blazer"
              : "Light jacket"
            : null;
  const extra =
    low < 4
      ? "Gloves and a warm hat"
      : wet && !windy && code < 95
        ? "Compact umbrella"
        : !wet && code <= 2
          ? "Sunglasses"
          : null;
  const tip = snow
    ? "Pick boots with a grippy sole and keep socks dry."
    : wet
      ? "Choose a hood and water-resistant fabrics for wet spells."
      : windy
        ? "A close-fitting outer layer will keep the wind out."
        : high - low >= 10
          ? "Pack an extra layer for the cooler hours."
          : hot
            ? "Keep fabrics light and loose for the warmest hours."
            : "Start with comfortable layers you can take off as it warms up.";
  return {
    condition,
    top,
    bottom,
    shoes,
    layer,
    extra,
    tip,
    shorts,
    wet,
    cold,
    hot,
    work,
    sport,
  };
}
