// Motion layer: petals and stars when something is done, the living water glass, the travel scenes.
// Everything is drawn in code (no heavy library) and stays calm for people who turned on «reduce motion».
import { useEffect, useRef } from 'react'

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const COLORS = ['#8C1D40', '#F15BB5', '#F4C6D6', '#E9CBA7', '#B784A7']

/* ── where the finger last touched, so a celebration starts from there ── */
let lastX = typeof window !== 'undefined' ? window.innerWidth / 2 : 200, lastY = typeof window !== 'undefined' ? window.innerHeight / 2 : 300
if (typeof window !== 'undefined') window.addEventListener('pointerdown', e => { lastX = e.clientX; lastY = e.clientY }, { capture: true, passive: true })

type P = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; c: string; l: number; star: boolean }
let canvas: HTMLCanvasElement | null = null, ctx: CanvasRenderingContext2D | null = null, parts: P[] = [], running = false
function ensureCanvas() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999'
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
}
function size() {
  if (!canvas || !ctx) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (canvas.width !== Math.round(innerWidth * dpr)) { canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr) }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
function starPath(c: CanvasRenderingContext2D, s: number) {
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i, r = i % 2 ? s * 0.35 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.closePath()
}
function loop() {
  if (!ctx || !canvas) return
  ctx.clearRect(0, 0, innerWidth, innerHeight)
  parts = parts.filter(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.star ? 0.08 : 0.2; p.vx *= 0.985; p.r += p.vr; p.l -= p.star ? 0.018 : 0.009
    ctx!.save(); ctx!.translate(p.x, p.y); ctx!.rotate(p.r); ctx!.globalAlpha = Math.max(0, p.l); ctx!.fillStyle = p.c
    if (p.star) { starPath(ctx!, p.s); ctx!.fill() } else { ctx!.beginPath(); ctx!.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); ctx!.fill() }
    ctx!.restore()
    return p.l > 0 && p.y < innerHeight + 30
  })
  if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight) }
}
/** Petals (or stars) burst from a point. kind: small = one task, big = the whole day, stars = a prayer. */
export function celebrate(kind: 'small' | 'big' | 'stars' = 'small', at?: { x: number; y: number }) {
  try { if (navigator.vibrate) navigator.vibrate(kind === 'big' ? [15, 50, 25] : kind === 'stars' ? [12, 40, 18] : 10) } catch { /* no vibration */ }
  if (reducedMotion() || typeof document === 'undefined') return
  ensureCanvas(); size()
  const add = (x: number, y: number, n: number, power: number, star: boolean, palette = COLORS) => {
    for (let i = 0; i < n; i++) {
      const a = star ? (Math.PI * 2 * i) / n : Math.random() * Math.PI * 2
      const sp = star ? power * (0.6 + Math.random() * 0.5) : Math.random() * power
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: star ? Math.sin(a) * sp : -Math.random() * power - 2, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
        s: star ? 4 + Math.random() * 4 : (power > 6 ? 5 : 3) + Math.random() * 4, c: palette[i % palette.length], l: 1, star })
    }
  }
  const x = at?.x ?? lastX, y = at?.y ?? lastY
  if (kind === 'small') add(x, y, 16, 5, false)
  else if (kind === 'stars') add(x, y, 18, 4.5, true, ['#FFB3D9', '#E9CBA7', '#8C1D40', '#F15BB5'])
  else { const H = innerHeight; add(innerWidth / 2, H - 20, 80, 10, false); add(20, H - 20, 35, 9, false); add(innerWidth - 20, H - 20, 35, 9, false) }
  if (!running) { running = true; requestAnimationFrame(loop) }
}

/* ── the living water glass ── */
export function WaterGlass({ value, goal, onAdd, label }: { value: number; goal: number; onAdd: () => void; label: string }) {
  const w1 = useRef<SVGPathElement>(null), w2 = useRef<SVGPathElement>(null), bub = useRef<SVGGElement>(null), spl = useRef<SVGGElement>(null)
  const stream = useRef<SVGRectElement>(null), jug = useRef<SVGPathElement>(null)
  const st = useRef({ lvl: 212, tgt: 212, amp: 2, t: 0, bubbles: [] as any[], splash: [] as any[] })
  const level = (v: number) => 212 - Math.min(1, v / Math.max(1, goal)) * 150
  useEffect(() => { st.current.tgt = level(value) }, [value, goal])
  useEffect(() => {
    const s = st.current; s.lvl = s.tgt = level(value)
    const wave = (y: number, a: number, ph: number, k: number) => { let d = `M120 ${y + a * Math.sin(ph)}`; for (let x = 120; x <= 240; x += 6) d += ` L${x} ${(y + a * Math.sin((k * x) / 18 + ph)).toFixed(1)}`; return d + ' L240 230 L120 230Z' }
    if (reducedMotion()) { const draw = () => { w1.current?.setAttribute('d', wave(s.tgt, 0, 0, 1)); w2.current?.setAttribute('d', wave(s.tgt - 3, 0, 0, 1)) }; draw(); const i = setInterval(draw, 400); return () => clearInterval(i) }
    let raf = 0, alive = true
    const NS = 'http://www.w3.org/2000/svg'
    const frame = () => {
      if (!alive) return
      if (document.visibilityState === 'visible') {
        s.t += 0.06; s.lvl += (s.tgt - s.lvl) * 0.035; s.amp += (2.2 - s.amp) * 0.02
        w1.current?.setAttribute('d', wave(s.lvl, s.amp, s.t, 1)); w2.current?.setAttribute('d', wave(s.lvl - 3, s.amp * 1.1, -s.t * 1.3 + 1, 1.3))
        if (bub.current && Math.random() < 0.06 && s.lvl < 205) { const e = document.createElementNS(NS, 'circle'); e.setAttribute('fill', '#fff'); e.setAttribute('opacity', '.55'); bub.current.appendChild(e); s.bubbles.push({ x: 150 + Math.random() * 60, y: 210, r: 1 + Math.random() * 2.5, e }) }
        s.bubbles = s.bubbles.filter(b => { b.y -= 0.6 + b.r * 0.25; b.x += Math.sin(b.y / 9) * 0.3; b.e.setAttribute('cx', b.x); b.e.setAttribute('cy', b.y); b.e.setAttribute('r', b.r); if (b.y < s.lvl + 4) { b.e.remove(); return false } return true })
        s.splash = s.splash.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.l -= 0.03; p.e.setAttribute('cx', p.x); p.e.setAttribute('cy', p.y); p.e.setAttribute('opacity', Math.max(0, p.l)); if (p.l <= 0 || p.y > s.lvl + 6) { p.e.remove(); return false } return true })
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { alive = false; cancelAnimationFrame(raf) }
  }, [])
  const pour = () => {
    const s = st.current
    if (!reducedMotion()) {
      jug.current?.animate([{ opacity: 0, transform: 'translate(30px,-10px) rotate(0)' }, { opacity: 1, transform: 'translate(0,0) rotate(-18deg)', offset: 0.25 }, { opacity: 1, transform: 'translate(0,0) rotate(-24deg)', offset: 0.75 }, { opacity: 0, transform: 'translate(30px,-10px) rotate(0)' }], { duration: 1300, easing: 'ease-in-out' })
      const h = Math.max(10, s.lvl - 40)
      stream.current?.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 0.8, offset: 0.35 }, { height: h + 'px', opacity: 0.8, offset: 0.7 }, { height: '0px', opacity: 0, transform: `translateY(${h}px)` }], { duration: 1300, easing: 'ease-in-out' })
      setTimeout(() => {
        s.amp = 9
        if (spl.current) for (let i = 0; i < 14; i++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); e.setAttribute('r', String(1.5 + Math.random() * 2.5)); e.setAttribute('fill', i % 2 ? '#8C1D40' : '#B784A7'); spl.current.appendChild(e); s.splash.push({ x: 180, y: s.lvl, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 3.5, l: 1, e }) }
      }, 420)
    }
    try { navigator.vibrate?.(10) } catch { /* */ }
    setTimeout(onAdd, reducedMotion() ? 0 : 450)
  }
  return <button className="water-glass" onClick={pour} aria-label={label}>
    <svg viewBox="100 0 160 230" width="120" height="172" aria-hidden="true">
      <path ref={jug} d="M150 20 q8 -10 30 -6 l28 4 q6 2 4 8 l-6 14 q-2 4 -8 3 l-40 -2 q-10 -1 -8 -21z" fill="#B784A7" opacity="0" />
      <rect ref={stream} x="177" y="36" width="7" height="0" rx="3.5" fill="#8C1D40" opacity=".75" />
      <defs><clipPath id="wg-clip"><path d="M128 58 L232 58 L220 204 Q219 212 211 212 L149 212 Q141 212 140 204 Z" /></clipPath></defs>
      <g clipPath="url(#wg-clip)"><path ref={w2} fill="#B784A7" opacity=".6" /><path ref={w1} fill="#8C1D40" opacity=".78" /><g ref={bub} /></g>
      <path d="M128 58 L232 58 L220 204 Q219 212 211 212 L149 212 Q141 212 140 204 Z" fill="rgba(255,255,255,.25)" stroke="#6E1630" strokeWidth="2.5" strokeOpacity=".55" />
      <path d="M140 70 L150 196" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".55" />
      <g ref={spl} />
    </svg>
  </button>
}

/* ── travel scenes ── */
export const VEHICLES = ['plane', 'car', 'train', 'tram'] as const
export type Vehicle = typeof VEHICLES[number]
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

/** A small animated landscape: the trip's vehicle crosses it when the card opens or is tapped. */
export function TravelScene({ vehicle, playKey }: { vehicle: Vehicle; playKey?: any }) {
  const root = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = root.current; if (!svg) return
    const q = (id: string) => svg.querySelector<SVGGElement>(`[data-k="${id}"]`)!
    for (const k of VEHICLES) q(k).setAttribute('opacity', '0')
    q('rails').setAttribute('opacity', vehicle === 'train' || vehicle === 'tram' ? '1' : '0')
    q('wire').setAttribute('opacity', vehicle === 'tram' ? '.7' : '0')
    q('dash').setAttribute('opacity', vehicle === 'car' ? '1' : '0')
    const el = q(vehicle); el.setAttribute('opacity', '1')
    const trail = q('trail'), smoke = q('smoke'), spk = q('spk'); trail.innerHTML = ''; smoke.innerHTML = ''; spk.innerHTML = ''
    if (reducedMotion()) { el.setAttribute('transform', vehicle === 'plane' ? 'translate(180,70) scale(-1,1)' : `translate(180,${vehicle === 'car' ? 166 : vehicle === 'train' ? 176 : 170})`); return }
    const NS = 'http://www.w3.org/2000/svg', mk = (tag: string, a: Record<string, any>, p: Element) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); p.appendChild(e); return e }
    const start = performance.now(), D = vehicle === 'plane' ? 3200 : 3600
    let last = 0, raf = 0; const pts: number[][] = []
    const f = (now: number) => {
      const p = Math.min(1, (now - start) / D), e = ease(p)
      if (vehicle === 'plane') {
        const t = e, x = (1 - t) * (1 - t) * 390 + 2 * (1 - t) * t * 150 + t * t * -40, y = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 165 + t * t * 20
        const dx = -2 * (1 - t) * 390 + 2 * (1 - 2 * t) * 150 + 2 * t * -40, dy = -2 * (1 - t) * 168 + 2 * (1 - 2 * t) * 165 + 2 * t * 20
        const a = (Math.atan2(dy, dx) * 180) / Math.PI + 180
        el.setAttribute('transform', `translate(${x},${y}) rotate(${a}) scale(-1,1)`)
        if (now - last > 40) { last = now; pts.push([x + 14 * Math.cos((a * Math.PI) / 180), y]); if (pts.length > 40) pts.shift(); trail.innerHTML = ''; pts.forEach((pt, i) => mk('circle', { cx: pt[0], cy: pt[1], r: 1 + i / 14, fill: '#fff', opacity: (i / pts.length) * 0.9 }, trail)) }
        q('clouds').setAttribute('transform', `translate(${e * 40},0)`)
      } else {
        const x = vehicle === 'car' ? 200 - 60 * Math.sin(p * 3.14) + (p > 0.8 ? -(p - 0.8) * 1200 : 0) : 420 - e * 560
        const y = vehicle === 'tram' ? 170 : vehicle === 'train' ? 176 : 166 + Math.sin(now / 90) * 1.2
        el.setAttribute('transform', `translate(${x},${y})`)
        const sh = (now - start) * (vehicle === 'car' ? 0.25 : 0.12)
        q('hills1').setAttribute('transform', `translate(${(sh * 0.35) % 360},0)`); q('hills2').setAttribute('transform', `translate(${(sh * 0.7) % 360},0)`); q('dash').setAttribute('transform', `translate(${(sh * 1.6) % 44},0)`)
        if (vehicle === 'car') { const r = (now - start) * 0.9; q('wh1').setAttribute('transform', `translate(-18,5) rotate(${-r})`); q('wh2').setAttribute('transform', `translate(18,5) rotate(${-r})`) }
        if (vehicle === 'train' && now - last > 140) { last = now; const c = mk('circle', { cx: x - 22, cy: y - 42, r: 4, fill: '#fff', opacity: 0.9 }, smoke); c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 0.9 }, { transform: 'translate(30px,-40px) scale(3)', opacity: 0 }], { duration: 1400, easing: 'ease-out' }).onfinish = () => c.remove() }
        if (vehicle === 'tram' && Math.random() < 0.18) { const s = mk('circle', { cx: x + 6, cy: 96, r: 2, fill: '#FFB3D9' }, spk); s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.random() * 20 - 10}px,${Math.random() * 14 + 4}px)`, opacity: 0 }], { duration: 400 }).onfinish = () => s.remove() }
      }
      if (p < 1) raf = requestAnimationFrame(f)
      else if (vehicle !== 'plane') el.setAttribute('transform', `translate(180,${vehicle === 'car' ? 166 : vehicle === 'train' ? 176 : 170})`)
    }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [vehicle, playKey])
  return <svg ref={root} className="travel-scene" viewBox="0 0 360 200" width="100%" aria-hidden="true">
    <rect width="360" height="200" fill="#F7E8EF" />
    <circle cx="290" cy="52" r="26" fill="#E9CBA7" />
    <g data-k="clouds"><g transform="translate(40,40)"><ellipse rx="26" ry="10" fill="#fff" /><ellipse cx="14" cy="-7" rx="16" ry="11" fill="#fff" /></g><g transform="translate(200,70)"><ellipse rx="22" ry="8" fill="#fff" /><ellipse cx="-10" cy="-6" rx="12" ry="9" fill="#fff" /></g><g transform="translate(330,30)"><ellipse rx="18" ry="7" fill="#fff" /></g></g>
    <g data-k="hills1"><path d="M-360 150 Q-300 100 -240 140 T-120 135 T0 150 Q60 100 120 140 T240 135 T360 150 Q420 100 480 140 T600 135 T720 150 V200 H-360Z" fill="#F4C6D6" /></g>
    <g data-k="hills2"><path d="M-360 165 Q-280 130 -200 160 T-40 160 T120 165 Q200 130 280 160 T440 160 T600 165 V200 H-360Z" fill="#B784A7" opacity=".55" /></g>
    <rect x="0" y="172" width="360" height="28" fill="#4A1D3F" />
    <g data-k="dash">{Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 44} y="185" width="22" height="3" rx="1.5" fill="#E9CBA7" />)}</g>
    <g data-k="rails" opacity="0"><rect x="0" y="176" width="360" height="2" fill="#E9CBA7" /><rect x="0" y="184" width="360" height="2" fill="#E9CBA7" /></g>
    <line data-k="wire" x1="0" y1="96" x2="360" y2="96" stroke="#4A1D3F" strokeWidth="1.5" opacity="0" />
    <g data-k="trail" /><g data-k="smoke" /><g data-k="spk" />
    <g data-k="plane" opacity="0"><path d="M-22 0 L18 -4 Q26 -4 26 0 Q26 4 18 4 L-22 0Z" fill="#8C1D40" /><path d="M2 -2 L-8 -16 L-2 -16 L10 -2Z" fill="#6E1630" /><path d="M2 2 L-8 14 L-2 14 L10 2Z" fill="#6E1630" /><path d="M-20 -1 L-26 -10 L-21 -10 L-14 -1Z" fill="#6E1630" /><circle cx="16" cy="-1" r="1.6" fill="#F4C6D6" /><circle cx="10" cy="-1" r="1.6" fill="#F4C6D6" /><circle cx="4" cy="-1" r="1.6" fill="#F4C6D6" /></g>
    <g data-k="car" opacity="0"><path d="M-30 -8 Q-28 -22 -12 -24 L10 -24 Q22 -22 28 -8 L32 -6 Q34 4 26 4 L-30 4 Q-36 4 -34 -4Z" fill="#8C1D40" /><path d="M-10 -20 L8 -20 Q16 -19 20 -10 L-14 -10Z" fill="#F4C6D6" /><g data-k="wh1" transform="translate(-18,5)"><circle r="7" fill="#2a0f22" /><path d="M-5 0 H5 M0 -5 V5" stroke="#E9CBA7" strokeWidth="1.5" /></g><g data-k="wh2" transform="translate(18,5)"><circle r="7" fill="#2a0f22" /><path d="M-5 0 H5 M0 -5 V5" stroke="#E9CBA7" strokeWidth="1.5" /></g></g>
    <g data-k="train" opacity="0"><rect x="-40" y="-30" width="54" height="30" rx="6" fill="#8C1D40" /><rect x="-34" y="-24" width="12" height="10" rx="2" fill="#F4C6D6" /><rect x="-18" y="-24" width="12" height="10" rx="2" fill="#F4C6D6" /><path d="M14 -30 Q30 -28 30 -10 L30 0 L14 0Z" fill="#6E1630" /><rect x="-26" y="-40" width="8" height="12" fill="#4A1D3F" /><rect x="-102" y="-26" width="58" height="26" rx="5" fill="#B784A7" /><rect x="-164" y="-26" width="58" height="26" rx="5" fill="#B784A7" /><g fill="#2a0f22"><circle cx="-30" cy="2" r="4" /><circle cx="2" cy="2" r="4" /><circle cx="-92" cy="2" r="4" /><circle cx="-54" cy="2" r="4" /><circle cx="-154" cy="2" r="4" /><circle cx="-116" cy="2" r="4" /></g></g>
    <g data-k="tram" opacity="0"><rect x="-60" y="-40" width="120" height="40" rx="10" fill="#F15BB5" /><rect x="-60" y="-14" width="120" height="6" fill="#8C1D40" /><g fill="#fff" opacity=".85"><rect x="-52" y="-34" width="18" height="14" rx="3" /><rect x="-28" y="-34" width="18" height="14" rx="3" /><rect x="-4" y="-34" width="18" height="14" rx="3" /><rect x="20" y="-34" width="18" height="14" rx="3" /></g><path d="M0 -40 L-10 -58 L6 -76" stroke="#4A1D3F" strokeWidth="2" fill="none" /><g fill="#2a0f22"><circle cx="-40" cy="2" r="4" /><circle cx="40" cy="2" r="4" /></g></g>
  </svg>
}
