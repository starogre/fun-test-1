import { createContext, useContext, useEffect, useSyncExternalStore } from 'react'

/*
 * Backdrop: "Caustics" — light rippling on a seabed in perspective, filling the lower ~42% of the
 * frame, behind every card. Rendered PS2-style: a 640×360 framebuffer, ordered dither, 5-bit alpha,
 * faint field lines, smeared up to 1080p by the browser's bilinear scaling. Pulses lightly on the
 * 174 BPM kick (it runs on song time, not story time).
 *
 * The shader draws into an off-screen WebGL2 canvas with the stage colour baked in (opaque), which
 * is snapshotted to a JPEG blob and shown through an SVG <image>. A canvas inside <foreignObject>
 * would be simpler, but WebKit mispositions composited canvases there, and the reel is watched on
 * phones. Each palette has one frame in flight at a time, so the backdrop updates at whatever rate
 * the device manages (usually 30–60 fps) while the SVG never waits on it. Without WebGL2 the stage
 * falls back to its plain colour.
 */

export const SongT = createContext(0)

type PalId = 'light' | 'dark'
const W = 640, H = 360
const BEAT = 60 / 174
const PAL: Record<PalId, { stage: string; a: string; b: string; dark: number }> = {
  light: { stage: '#e9e9e7', a: '#9b0f5f', b: '#6b4fd8', dark: 0 },
  dark: { stage: '#070707', a: '#d9418f', b: '#c7b8ff', dark: 1 },
}

const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uBeat, uDark;
uniform vec3 uA, uB, uStage;
out vec4 o;
const float COV = 0.42;
float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float kick(){ return exp(-fract(uBeat) * 5.0); }
float region(float h){ return 1.0 - smoothstep(COV * 0.55, COV * 1.15, h); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  float hz = COV * 1.05, h = uv.y, below = hz - h;
  vec3 col = uB; float a = 0.0;
  if (below > 0.0) {
    float z = 0.45 / below;
    vec2 w = vec2((uv.x - 0.5) * asp * z, z + uT * 0.12) * 0.9;
    vec2 p = mod(w * 6.28318, 6.28318) - 250.0, i = p;
    float c = 1.0, inten = 0.005, t = uT * 0.35 + 23.0;
    for (int n = 0; n < 4; n++) {
      float tt = t * (1.0 - (3.5 / float(n + 1)));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 4.0; c = 1.17 - pow(c, 1.4);
    float v = clamp(pow(abs(c), 7.0), 0.0, 1.0);
    float fog = exp(-z * 0.12) * smoothstep(0.0, 0.08, below);
    col = mix(uB, uA, clamp(v * 0.8 + 0.1 * kick(), 0.0, 1.0));
    a = (v * 0.9 * fog + 0.18 * fog) * region(h);
  }
  a = clamp(a + (bayer4(gl_FragCoord.xy) - 0.5) / 14.0, 0.0, 1.0);
  a = floor(a * 24.0 + 0.5) / 24.0;
  a *= 0.88 + 0.12 * mod(floor(gl_FragCoord.y), 2.0);
  a = clamp(a * mix(0.34, 0.5, uDark), 0.0, 1.0);
  o = vec4(mix(uStage, col, a), 1.0);
}`

type Slot = { url: string | null; want: number | null; busy: boolean; have: number }
const slots: Record<PalId, Slot> = {
  light: { url: null, want: null, busy: false, have: NaN },
  dark: { url: null, want: null, busy: false, have: NaN },
}
let ok: boolean | undefined
let canvas: HTMLCanvasElement
let gl: WebGL2RenderingContext
let U: Record<string, WebGLUniformLocation | null> = {}
let version = 0
const listeners = new Set<() => void>()
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

function init() {
  if (ok !== undefined) return ok
  ok = false
  try {
    canvas = document.createElement('canvas')
    canvas.width = W; canvas.height = H
    const c = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true })
    if (!c) return ok
    gl = c
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const pr = gl.createProgram()!
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS))
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return ok
    gl.useProgram(pr)
    for (const n of ['uRes', 'uT', 'uBeat', 'uDark', 'uA', 'uB', 'uStage']) U[n] = gl.getUniformLocation(pr, n)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.viewport(0, 0, W, H)
    gl.uniform2f(U.uRes, W, H)
    ok = true
  } catch (e) {
    console.warn('Backdrop disabled:', e)
  }
  return ok
}

async function pump(id: PalId) {
  const s = slots[id]
  if (s.busy || s.want === null) return
  const t = s.want
  s.want = null
  if (Math.abs(t - s.have) < 1 / 90) return
  s.busy = true
  try {
    const P = PAL[id]
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uBeat, t / BEAT); gl.uniform1f(U.uDark, P.dark)
    gl.uniform3fv(U.uA, rgb(P.a)); gl.uniform3fv(U.uB, rgb(P.b)); gl.uniform3fv(U.uStage, rgb(P.stage))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // toBlob copies the bitmap synchronously, so both palettes can share one canvas.
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92))
    if (blob) {
      const url = URL.createObjectURL(blob)
      const img = new Image()
      img.src = url
      await img.decode().catch(() => {})
      const old = s.url
      s.url = url; s.have = t
      if (old) setTimeout(() => URL.revokeObjectURL(old), 1500)
      version++
      listeners.forEach((f) => f())
    }
  } finally {
    s.busy = false
  }
  if (s.want !== null) pump(id)
}

function request(id: PalId, t: number) {
  if (!init()) return
  slots[id].want = t
  pump(id)
}

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
const snap = () => version

/** The stage: plain colour, with the caustics frame over it once one is ready. Used for the scene's
 *  ground and again for its veil (at the veil's opacity), so fading UI fades into the water too. */
export function Backdrop({ dark, opacity = 1 }: { dark: boolean; opacity?: number }) {
  const song = useContext(SongT)
  const id: PalId = dark ? 'dark' : 'light'
  useSyncExternalStore(subscribe, snap, snap)
  useEffect(() => { request(id, song) }, [id, song])
  const url = slots[id].url
  return (
    <g opacity={opacity}>
      <rect width={1920} height={1080} fill={PAL[id].stage} />
      {url && <image href={url} width={1920} height={1080} preserveAspectRatio="none" />}
    </g>
  )
}

/** For offline rendering: resolves once no backdrop frame is pending or in flight. */
export function backdropSettled(): Promise<void> {
  return new Promise((done) => {
    const check = () => (Object.values(slots).some((s) => s.busy || s.want !== null) ? setTimeout(check, 4) : done())
    check()
  })
}
