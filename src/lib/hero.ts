/* WebGL hero: a stirred ink tank behind the name.
   Pass 1 advects a dye field through a divergence-free curl-noise flow (pointer stirs it).
   Pass 2 composites that dye as the background and cuts the name out of it, with a
   misregistered red plate and an optional halftone treatment (?name=halftone, or keys 1/2). */
import { gsap } from "gsap"
import * as THREE from "three"

export async function initHero(section: HTMLElement, word: string) {
  await document.fonts.load("600 200px Poppins")

  const canvas = section.querySelector("canvas") as HTMLCanvasElement
  const touch = matchMedia("(pointer: coarse)").matches
  const dpr = Math.min(devicePixelRatio, 2)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  })
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
  quad.frustumCulled = false
  scene.add(quad)

  const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }"

  const ADVECT = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uDye;
    uniform vec2 uRes, uMouse;
    uniform float uTime, uDt, uForce, uBurst, uSeed;

    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float vnoise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
                 mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++){ v += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; }
      return v;
    }
    /* curl of a scalar field is divergence free, so the dye never bunches up */
    vec2 curl(vec2 p){
      float e = 0.08;
      return vec2(fbm(p + vec2(0., e)) - fbm(p - vec2(0., e)),
                  fbm(p - vec2(e, 0.)) - fbm(p + vec2(e, 0.))) / (2.0 * e);
    }
    void main(){
      vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
      vec2 p = vUv * aspect;

      vec2 vel = curl(p * 1.7 + vec2(uTime * 0.05, -uTime * 0.032)) * 0.075;
      vel += curl(p * 3.6 - vec2(uTime * 0.026, uTime * 0.06)) * 0.028;

      vec2 d = (vUv - uMouse) * aspect;
      vel += vec2(-d.y, d.x) * uForce * 0.9 * exp(-dot(d, d) * 22.0);
      vel -= normalize(d + 1e-5) * uBurst * 0.55 * exp(-dot(d, d) * 55.0);

      vec3 dye = texture2D(uDye, vUv - vel * uDt * 5.0).rgb * 0.992;

      float ink = exp(-dot(d, d) * 620.0);
      dye.r += ink * uForce * 0.6;
      dye.g += ink * uForce * 0.22;
      dye.r += exp(-dot(d, d) * 80.0) * uBurst * 0.28;

      for (int i = 0; i < 4; i++){
        float fi = float(i);
        vec2 c = vec2(0.5 + 0.4 * sin(uTime * 0.08 + fi * 2.3), 0.55 + 0.34 * cos(uTime * 0.065 + fi * 1.9));
        vec2 dc = (vUv - c) * aspect;
        float r = exp(-dot(dc, dc) * 7.0);
        dye.r += r * 0.0042;
        dye.g += r * 0.0028 * (0.55 + 0.45 * sin(uTime * 0.23 + fi * 1.3));
      }

      dye.r += fbm(vUv * aspect * 3.2 + 4.0) * uSeed * 0.35;
      dye.g += fbm(vUv * aspect * 2.1 + 11.0) * uSeed * 0.12;

      gl_FragColor = vec4(clamp(dye, 0.0, 1.5), 1.0);
    }`

  const DISPLAY = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uDye, uGlyph;
    uniform vec2 uRes, uMouse, uGhost;
    uniform float uTime, uIn, uForce, uMode, uDpr;

    const vec3 INK  = vec3(0.043, 0.043, 0.047);
    const vec3 BONE = vec3(0.949, 0.945, 0.925);
    const vec3 RED  = vec3(0.941, 0.227, 0.086);

    void main(){
      vec2 px = 1.0 / uRes;
      vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
      vec2 dm = (vUv - uMouse) * aspect;
      float mf = exp(-dot(dm, dm) * 18.0);

      vec3 dye = texture2D(uDye, vUv).rgb;

      vec3 col = INK;
      col += BONE * dye.r * 0.3;
      col += RED * dye.g * 0.26;
      col += BONE * mf * 0.02 * uForce;

      /* the name rises into place as uIn goes 0 -> 1 */
      vec2 guv = vUv + vec2(0.0, (1.0 - uIn) * 0.05);
      float dist = length(dm);
      float ring = sin(dist * 20.0 - uTime * 3.0) * exp(-dist * 2.4);
      guv += normalize(vUv - uMouse + 1e-4) * ring * 0.0035 * uForce;

      float m  = texture2D(uGlyph, guv).a;
      float mR = texture2D(uGlyph, guv + vec2(px.x * 1.5, 0.0)).a;
      float mD = texture2D(uGlyph, guv + vec2(0.0, px.y * 1.5)).a;
      float edge = clamp(abs(mR - m) + abs(mD - m), 0.0, 1.0);

      /* red plate, offset like a second pass through the press */
      float ghost = texture2D(uGlyph, guv - uGhost).a;
      col = mix(col, RED, ghost * (1.0 - m) * 0.6);

      vec3 fill = BONE;
      fill = mix(fill, INK, smoothstep(0.22, 0.85, dye.r) * 0.45);
      fill = mix(fill, RED, smoothstep(0.12, 0.42, dye.g) * 0.7);

      if (uMode > 0.5){
        vec2 cell = fract((guv * uRes) / (uDpr * 7.0)) - 0.5;
        float lum = 0.55 + 0.45 * smoothstep(0.05, 0.6, dye.r);
        float rad = 0.5 * sqrt(clamp(lum, 0.0, 1.0));
        float dot_ = smoothstep(rad, rad - 0.14, length(cell));
        vec3 ink2 = mix(BONE, RED, smoothstep(0.06, 0.28, dye.g) * 0.85);
        col = mix(col, ink2, dot_ * m);
      } else {
        col = mix(col, fill, m);
      }
      col = mix(col, RED, edge * m * 0.7);

      col *= 1.0 - 0.22 * smoothstep(0.35, 1.05, length((vUv - 0.5) * vec2(1.25, 1.0)));
      gl_FragColor = vec4(col, clamp(uIn * 1.4, 0.0, 1.0));
    }`

  const halfFloat =
    renderer.extensions.has("EXT_color_buffer_half_float") ||
    renderer.extensions.has("EXT_color_buffer_float")
  const rtOpts = {
    type: halfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  }

  let rtA = new THREE.WebGLRenderTarget(2, 2, rtOpts)
  let rtB = new THREE.WebGLRenderTarget(2, 2, rtOpts)

  const adv = new THREE.ShaderMaterial({
    uniforms: {
      uDye: { value: null },
      uRes: { value: new THREE.Vector2() },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTime: { value: 0 },
      uDt: { value: 0.016 },
      uForce: { value: 0 },
      uBurst: { value: 0 },
      uSeed: { value: 1 },
    },
    vertexShader: VS,
    fragmentShader: ADVECT,
    depthTest: false,
    depthWrite: false,
  })

  const disp = new THREE.ShaderMaterial({
    uniforms: {
      uDye: { value: null },
      uGlyph: { value: null },
      uRes: { value: new THREE.Vector2() },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uGhost: { value: new THREE.Vector2(0.006, 0.003) },
      uTime: { value: 0 },
      uIn: { value: 0 },
      uForce: { value: 0 },
      uMode: { value: 0 },
      uDpr: { value: dpr },
    },
    vertexShader: VS,
    fragmentShader: DISPLAY,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  })

  let glyphTex: THREE.CanvasTexture | undefined
  let W = 2
  let H = 2
  const makeGlyph = () => {
    W = Math.max(2, section.clientWidth)
    H = Math.max(2, section.clientHeight)
    const c = document.createElement("canvas")
    c.width = Math.round(W * dpr)
    c.height = Math.round(H * dpr)
    const g = c.getContext("2d") as CanvasRenderingContext2D
    g.scale(dpr, dpr)
    g.font = "600 100px Poppins"
    const size = Math.min((100 * (W * 0.92)) / g.measureText(word).width, H * 0.5)
    g.font = "600 " + size + "px Poppins"
    g.textAlign = "center"
    g.fillStyle = "#fff"
    g.fillText(word, W / 2, H - g.measureText(word).actualBoundingBoxDescent - 24)
    const tex = new THREE.CanvasTexture(c)
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    if (glyphTex) glyphTex.dispose()
    glyphTex = tex
    disp.uniforms.uGlyph.value = tex
  }

  const resize = () => {
    makeGlyph()
    const scale = touch ? 0.3 : 0.5
    const sw = Math.max(2, Math.round(W * dpr * scale))
    const sh = Math.max(2, Math.round(H * dpr * scale))
    rtA.setSize(sw, sh)
    rtB.setSize(sw, sh)
    adv.uniforms.uRes.value.set(sw, sh)
    disp.uniforms.uRes.value.set(W * dpr, H * dpr)
    renderer.setSize(W, H, false)
    renderer.setPixelRatio(dpr)
  }
  resize()

  const target = new THREE.Vector2(0.5, 0.5)
  const mouse = new THREE.Vector2(0.5, 0.5)
  let force = 0
  let forceTarget = 0
  let burst = 0
  let visible = true
  let last = 0
  let started = false
  let seed = 1

  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = 1 - (e.clientY - r.top) / r.height
    if (!started) {
      mouse.set(x, y)
      started = true
    }
    const speed = Math.hypot(x - target.x, (y - target.y) * (r.height / r.width))
    target.set(x, y)
    forceTarget = Math.min(1, forceTarget + speed * 18)
  }
  section.addEventListener("pointermove", move, { passive: true })
  section.addEventListener(
    "pointerdown",
    (e) => {
      move(e)
      burst = 1
    },
    { passive: true }
  )

  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(section)

  const tick = (time: number) => {
    if (!visible || document.hidden) return
    const dt = last ? Math.min(time - last, 1 / 30) : 1 / 60
    last = time

    const k = 1 - Math.exp(-dt * 9)
    mouse.lerp(target, k)
    force += (forceTarget - force) * (1 - Math.exp(-dt * 14))
    forceTarget *= Math.exp(-dt * 3.2)
    burst *= Math.exp(-dt * 3.4)
    seed = Math.max(0, seed - dt * 1.2)

    adv.uniforms.uDye.value = rtA.texture
    adv.uniforms.uTime.value = time
    adv.uniforms.uDt.value = dt
    adv.uniforms.uForce.value = force
    adv.uniforms.uBurst.value = burst
    adv.uniforms.uSeed.value = seed
    adv.uniforms.uMouse.value.copy(mouse)
    quad.material = adv
    renderer.setRenderTarget(rtB)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    const swap = rtA
    rtA = rtB
    rtB = swap

    disp.uniforms.uDye.value = rtA.texture
    disp.uniforms.uTime.value = time
    disp.uniforms.uMouse.value.copy(mouse)
    disp.uniforms.uForce.value = force
    const gx = 0.006 + (mouse.x - 0.5) * 0.012 + Math.sin(time * 0.8) * 0.0015
    const gy = 0.003 + (mouse.y - 0.5) * 0.008
    disp.uniforms.uGhost.value.set(gx, gy)
    quad.material = disp
    renderer.render(scene, camera)

    if (!section.classList.contains("gl")) section.classList.add("gl")
  }

  gsap.ticker.add(tick)
  canvas.addEventListener("webglcontextlost", () => {
    gsap.ticker.remove(tick)
    section.classList.remove("gl")
  })

  let resizeTimer: number | undefined
  addEventListener("resize", () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      if (section.clientWidth !== W || Math.abs(section.clientHeight - H) > 80) resize()
    }, 200)
  })

  /* two name treatments: 1 = liquid cut-out (default), 2 = halftone */
  const setMode = (m: number) => {
    disp.uniforms.uMode.value = m
    section.dataset.nameMode = m ? "halftone" : "liquid"
  }
  setMode(new URLSearchParams(location.search).get("name") === "halftone" ? 1 : 0)
  addEventListener("keydown", (e) => {
    if (e.key === "1") setMode(0)
    if (e.key === "2") setMode(1)
  })

  return {
    enter: () => gsap.to(disp.uniforms.uIn, { value: 1, duration: 2.2, ease: "none" }),
  }
}
