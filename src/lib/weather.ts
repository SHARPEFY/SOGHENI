// Current weather for a diary entry (Open-Meteo: free, no key; only the coordinates are sent).
export interface Weather { c: number; code: number; at: string }
const ICON: [number[], string, string][] = [
  [[0], '☀️', 'w_clear'], [[1, 2], '🌤️', 'w_partly'], [[3], '☁️', 'w_cloudy'], [[45, 48], '🌫️', 'w_fog'],
  [[51, 53, 55, 56, 57], '🌦️', 'w_drizzle'], [[61, 63, 65, 66, 67, 80, 81, 82], '🌧️', 'w_rain'],
  [[71, 73, 75, 77, 85, 86], '❄️', 'w_snow'], [[95, 96, 99], '⛈️', 'w_storm'],
]
export function weatherIcon(code: number): { icon: string; key: string } {
  const f = ICON.find(([cs]) => cs.includes(code)); return f ? { icon: f[1], key: f[2] } : { icon: '🌡️', key: 'w_unknown' }
}
export async function currentWeather(lat: number, lng: number): Promise<Weather | null> {
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code`)
    if (!r.ok) return null
    const j = await r.json()
    return { c: Math.round(j.current.temperature_2m), code: Number(j.current.weather_code), at: new Date().toISOString() }
  } catch { return null }
}

// Forecast for the home screen: now, hour by hour and 16 days ahead (and 7 days back), cached 30 min.
export interface Forecast {
  now: { c: number; feels: number; code: number; hum: number; wind: number; day: boolean }
  hours: { t: string; c: number; code: number; rain: number }[]
  days: { d: string; max: number; min: number; code: number; rain: number; uv: number; rise: string; set: string }[]
}
const CACHE = new Map<string, { at: number; f: Forecast }>()
export async function forecast(lat: number, lng: number): Promise<Forecast | null> {
  const key = lat.toFixed(2) + ',' + lng.toFixed(2)
  const hit = CACHE.get(key)
  if (hit && Date.now() - hit.at < 30 * 60000) return hit.f
  try {
    const q = `latitude=${lat}&longitude=${lng}&timezone=auto&past_days=7&forecast_days=16` +
      '&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m,is_day' +
      '&hourly=temperature_2m,weather_code,precipitation_probability' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset'
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + q)
    if (!r.ok) return null
    const j = await r.json(), c = j.current, h = j.hourly, d = j.daily
    const f: Forecast = {
      now: { c: Math.round(c.temperature_2m), feels: Math.round(c.apparent_temperature), code: Number(c.weather_code), hum: Math.round(c.relative_humidity_2m), wind: Math.round(c.wind_speed_10m), day: !!c.is_day },
      hours: h.time.map((t: string, i: number) => ({ t, c: Math.round(h.temperature_2m[i]), code: Number(h.weather_code[i]), rain: Number(h.precipitation_probability[i] ?? 0) })),
      days: d.time.map((x: string, i: number) => ({ d: x, max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), code: Number(d.weather_code[i]),
        rain: Number(d.precipitation_probability_max[i] ?? 0), uv: Math.round(Number(d.uv_index_max[i] ?? 0)), rise: String(d.sunrise[i] || '').slice(11, 16), set: String(d.sunset[i] || '').slice(11, 16) })),
    }
    CACHE.set(key, { at: Date.now(), f })
    return f
  } catch { return null }
}
/** A gentle word for the day, from the forecast. */
export function weatherTip(day: { max: number; min: number; code: number; rain: number; uv: number }): string | null {
  if ([95, 96, 99].includes(day.code)) return 'wt_storm'
  if (day.rain >= 50) return 'wt_umbrella'
  if ([71, 73, 75, 77, 85, 86].includes(day.code)) return 'wt_snow'
  if (day.max >= 32) return 'wt_hot'
  if (day.uv >= 7) return 'wt_uv'
  if (day.min <= 3) return 'wt_cold'
  return null
}
