// Free, keyless APIs from Open-Meteo: geocoding + daily forecast.
const WMO = {
  0: "Clear sky", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Fog", 51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain", 71: "Light snow", 73: "Snow", 75: "Heavy snow",
  80: "Rain showers", 81: "Rain showers", 82: "Heavy showers", 95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm",
};

export const describeCode = (code) => WMO[code] || "Mixed conditions";

export function shapeForecast(place, daily) {
  return {
    place: {
      name: place.name,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
    },
    daily: daily.time.map((date, i) => ({
      date,
      summary: describeCode(daily.weather_code[i]),
      max: Math.round(daily.temperature_2m_max[i]),
      min: Math.round(daily.temperature_2m_min[i]),
      rainChance: daily.precipitation_probability_max?.[i] ?? null,
    })),
    unit: "C",
  };
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Open-Meteo returned ${res.status}`);
  return res.json();
}

export async function getForecast(destination, days) {
  const geo = await getJson(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en`
  );
  const place = geo.results?.[0];
  if (!place) return null;

  const forecastDays = Math.min(Math.max(days, 1), 16);
  const data = await getJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto&forecast_days=${forecastDays}`
  );
  return shapeForecast(place, data.daily);
}
