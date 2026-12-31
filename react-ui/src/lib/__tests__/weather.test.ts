import { describe, it, expect } from 'vitest'
import { apiaryCoords, toWeatherData } from '../weather'

const forecast = (over: object = {}) => ({
  current: { time: '2026-05-01T09:15', temperature_2m: 22, relative_humidity_2m: 60, wind_speed_10m: 2, precipitation: 0, ...over },
  hourly: { temperature_2m: Array.from({ length: 48 }, (_, i) => i) },
})

describe('apiaryCoords', () => {
  it('uses the saved latitude / longitude', () => {
    expect(apiaryCoords([{ name: 'a', latitude: 35, longitude: 140 }])).toEqual({ lat: 35, lng: 140 })
  })
  it('falls back to a position stored inside the name', () => {
    expect(apiaryCoords([{ name: '{"name":"a","lat":35,"lng":140}' }])).toEqual({ lat: 35, lng: 140 })
  })
  it('returns null without a position', () => {
    expect(apiaryCoords([{ name: 'a', latitude: null, longitude: null }, { name: '{bad' }])).toBeNull()
  })
})

describe('toWeatherData', () => {
  it('maps the forecast and keeps 25 hourly points', () => {
    const w = toWeatherData(forecast())
    expect(w).toMatchObject({ tempC: 22, humidity: 60, windMs: 2, inspectable: true, fetchedAt: '09:15' })
    expect(w.tempHistory).toHaveLength(25)
  })
  it.each([{ precipitation: 0.5 }, { temperature_2m: 10 }, { wind_speed_10m: 6 }])('is not inspectable for %o', over => {
    expect(toWeatherData(forecast(over)).inspectable).toBe(false)
  })
})

describe('toWeatherData icon inputs', () => {
  it('keeps the weather code and day / night', () => {
    expect(toWeatherData(forecast({ weather_code: 61, is_day: 0 }))).toMatchObject({ weatherCode: 61, isDay: false })
  })
})
