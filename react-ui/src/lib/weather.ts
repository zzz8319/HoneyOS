import type { WeatherData } from '../features/dashboard/mockData'

/** Open-Meteo (https://open-meteo.com): no API key, free for non-commercial use. */
const ENDPOINT = 'https://api.open-meteo.com/v1/forecast'

export interface Coords { lat: number; lng: number }

function toCoords(lat: unknown, lng: unknown): Coords | null {
  return typeof lat === 'number' && typeof lng === 'number' ? { lat, lng } : null
}

/** First apiary with a position. Old rows keep it inside the JSON stored in `name`. */
export function apiaryCoords(farms: unknown[]): Coords | null {
  for (const farm of farms as Array<Record<string, unknown>>) {
    const direct = toCoords(farm.latitude, farm.longitude)
    if (direct) return direct
    if (typeof farm.name === 'string' && farm.name.startsWith('{')) {
      try {
        const parsed = JSON.parse(farm.name) as Record<string, unknown>
        const stored = toCoords(parsed.lat, parsed.lng)
        if (stored) return stored
      } catch { /* not JSON: a plain name */ }
    }
  }
  return null
}

interface Forecast {
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    wind_speed_10m: number
    precipitation: number
    weather_code?: number
    is_day?: number
  }
  hourly: { temperature_2m: number[] }
}

/** Rough guide for opening a hive. */
function inspectionNg(tempC: number, windMs: number, rain: number): string | undefined {
  if (rain > 0) return '雨のため内検は控えましょう'
  if (tempC < 15) return '気温が低めです'
  if (windMs >= 5) return '風が強めです'
  return undefined
}

export function toWeatherData({ current, hourly }: Forecast): WeatherData {
  const reason = inspectionNg(current.temperature_2m, current.wind_speed_10m, current.precipitation)
  return {
    tempC: current.temperature_2m,
    humidity: Math.round(current.relative_humidity_2m),
    windMs: current.wind_speed_10m,
    tempHistory: hourly.temperature_2m.slice(0, 25), // today 0:00 - tomorrow 0:00
    inspectable: !reason,
    inspectReason: reason,
    fetchedAt: current.time.slice(11, 16),
    weatherCode: current.weather_code,
    isDay: current.is_day !== 0,
  }
}

export async function fetchWeather({ lat, lng }: Coords): Promise<WeatherData> {
  const query = new URLSearchParams({
    latitude: lat.toFixed(2), // about 1 km: enough for weather, hides the exact site
    longitude: lng.toFixed(2),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code,is_day',
    hourly: 'temperature_2m',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: '2',
  })
  const res = await fetch(`${ENDPOINT}?${query}`)
  if (!res.ok) throw new Error(`weather ${res.status}`)
  return toWeatherData(await res.json() as Forecast)
}
