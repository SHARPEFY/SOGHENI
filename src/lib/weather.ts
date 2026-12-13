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
