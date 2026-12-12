import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

import { CONFIG } from "@/data/config"
import { initHero } from "@/lib/hero"

gsap.registerPlugin(ScrollTrigger)

export function initSite(): void {
  const $ = (s: string, c: ParentNode = document) => c.querySelector<HTMLElement>(s)
  const $$ = (s: string, c: ParentNode = document) => [...c.querySelectorAll<HTMLElement>(s)]
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches
  const root = document.documentElement

  /* copy the email without opening a mail app */
  const copy = document.createElement("button")
  copy.type = "button"
  copy.className = "copy"
  copy.textContent = "Copy email"
  copy.setAttribute("aria-live", "polite")
  $(".mail")?.after(copy)
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.email)
      copy.textContent = "Copied"
    } catch {
      copy.textContent = "Could not copy"
    }
    setTimeout(() => (copy.textContent = "Copy email"), 2000)
  })

  ;(window as Window & { __booted?: boolean }).__booted = true

  /* one ticker drives Lenis and the hero */
  let lenis: Lenis | undefined
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09, anchors: false })
    lenis.on("scroll", ScrollTrigger.update)
    gsap.ticker.add((t) => lenis?.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href")
        if (!id) return
        const t = $(id)
        if (!t) return
        e.preventDefault()
        lenis?.scrollTo(id === "#top" ? 0 : t)
        t.setAttribute("tabindex", "-1")
        t.focus({ preventScroll: true })
        history.pushState(null, "", id)
      })
    )
  }
  if (reduced) {
    root.classList.remove("js")
    return
  }

  /* masked word reveal that keeps links and reading order intact */
  const split = (el: HTMLElement) => {
    el.setAttribute("aria-label", el.textContent ?? "")
    el.innerHTML = (el.textContent ?? "")
      .split(" ")
      .map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`)
      .join(" ")
    return $$(".w>span", el)
  }

  /* preloader -> hero */
  const loader = $(".loader")
  const count = $(".loader-count")
  const n = { v: 0 }
  lenis?.stop()
  const heroReady = Promise.race<{ enter: () => void } | null>([
    initHero($(".hero") as HTMLElement, CONFIG.first).catch(() => null),
    new Promise((resolve) => setTimeout(() => resolve(null), 3000)),
  ])
  gsap.set(".position, .intro", { opacity: 0, y: 30 })
  gsap.from(".loader-name", { yPercent: 110, duration: 0.9, ease: "expo.out" })
  const counting = gsap.to(n, {
    v: 90,
    duration: 1.2,
    ease: "power2.inOut",
    onUpdate: () => count && (count.textContent = Math.round(n.v) + "%"),
  })
  Promise.all([
    heroReady,
    new Promise((r) => counting.eventCallback("onComplete", r)),
  ]).then(([hero]) => {
    gsap
      .timeline()
      .to(n, {
        v: 100,
        duration: 0.25,
        onUpdate: () => count && (count.textContent = Math.round(n.v) + "%"),
      })
      .to(".loader-name", { yPercent: -110, duration: 0.5, ease: "power3.in" })
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" })
      .add(() => hero && hero.enter(), "-=.65")
      .to(".position, .intro", { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "power3.out" }, "-=.4")
      .add(() => {
        loader?.remove()
        lenis?.start()
        ScrollTrigger.refresh()
      })
  })

  /* scroll */
  gsap.to(".position, .intro", {
    yPercent: -60,
    ease: "none",
    immediateRender: false,
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  })
  $$(".split").forEach((el) =>
    gsap.from(split(el), {
      yPercent: 115,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.05,
      scrollTrigger: { trigger: el, start: "top 88%" },
    })
  )
  /* horizontal moment: the statement travels sideways while pinned, leaning with scroll speed */
  const line = $("#h-about") as HTMLElement
  $(".statement")?.classList.add("run")
  /* one line: it starts at the right edge and travels left until it has fully passed */
  const travel = () => innerWidth + line.scrollWidth
  const lean = gsap.quickTo(line, "skewX", { duration: 0.5, ease: "power3" })
  gsap.fromTo(
    line,
    { x: () => innerWidth },
    {
      x: () => -line.scrollWidth,
      ease: "none",
      scrollTrigger: {
        trigger: ".statement",
        start: "top top",
        end: () => "+=" + travel() * 0.42,
        scrub: 0.5,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (s) => {
          lean(gsap.utils.clamp(-12, 12, s.getVelocity() / -220))
        },
      },
    }
  )
  ScrollTrigger.addEventListener("scrollEnd", () => lean(0))
  $$(".row").forEach((r) =>
    gsap.from(r.children, {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: { trigger: r, start: "top 90%" },
    })
  )
  /* header steps aside on the way down so it never sits on content */
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (s) => $(".bar")?.classList.toggle("away", s.direction > 0 && s.scroll() > 120),
  })
  /* keep the nav and cursor ink-coloured while the red contact section is under them */
  ScrollTrigger.create({
    trigger: ".contact",
    start: "top 80px",
    end: "bottom 80px",
    onToggle: (s) => root.classList.toggle("over-red", s.isActive),
  })

  /* contact heading: letters rise in, then dodge the pointer */
  const head = $("#h-contact") as HTMLElement
  head.setAttribute("aria-label", head.textContent ?? "")
  head.innerHTML = (head.textContent ?? "")
    .split(" ")
    .map(
      (w) =>
        `<span class="w" aria-hidden="true">${[...w]
          .map((c) => `<span><b>${c}</b></span>`)
          .join("")}</span>`
    )
    .join(" ")
  gsap.from($$("span>span", head), {
    yPercent: 120,
    duration: 1,
    ease: "expo.out",
    stagger: 0.02,
    scrollTrigger: { trigger: head, start: "top 85%" },
  })
  if (fine) {
    const letters = $$("b", head).map((b) => ({
      b,
      y: gsap.quickTo(b, "y", { duration: 0.5 }),
      r: gsap.quickTo(b, "rotation", { duration: 0.5 }),
    }))
    const rest = () =>
      letters.forEach((l) => {
        l.y(0)
        l.r(0)
      })
    head.addEventListener("pointermove", (e) =>
      letters.forEach((l) => {
        const r = (l.b.parentNode as HTMLElement).getBoundingClientRect()
        const dx = e.clientX - r.left - r.width / 2
        const dy = e.clientY - r.top - r.height / 2
        const f = Math.max(0, 1 - Math.hypot(dx, dy) / 180)
        l.y(-f * 36)
        l.r(dx > 0 ? -f * 14 : f * 14)
      })
    )
    head.addEventListener("pointerleave", rest)
  }
  /* bio: words light up as you read down */
  const bio = $(".bio p")
  if (bio) {
    bio.innerHTML = (bio.textContent ?? "")
      .split(" ")
      .map((w) => `<span class="lw">${w}</span>`)
      .join(" ")
    gsap.fromTo(
      $$(".lw", bio),
      { opacity: 0.15 },
      {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: bio, start: "top 85%", end: "bottom 50%", scrub: true },
      }
    )
  }

  /* stack and repos: the rule draws across, then the items rise */
  $$(".stack>div").forEach((d) => {
    gsap
      .timeline({ scrollTrigger: { trigger: d, start: "top 88%" } })
      .fromTo(d, { "--line": 0 }, { "--line": 1, duration: 1, ease: "expo.inOut" })
      .from($$("i", d), { y: 50, rotation: 8, opacity: 0, duration: 0.8, ease: "back.out(1.7)", stagger: 0.07 }, 0.3)
  })
  gsap.from(".repos li", {
    x: -60,
    opacity: 0,
    duration: 0.9,
    ease: "expo.out",
    stagger: 0.1,
    scrollTrigger: { trigger: ".repos", start: "top 85%" },
  })

  /* work: the measured percentages count up */
  $$(".outcome .n").forEach((b) => {
    const v = { n: 0 }
    b.textContent = "0"
    gsap.to(v, {
      n: Number(b.dataset.to ?? 0),
      duration: 1.6,
      ease: "power2.out",
      onUpdate: () => (b.textContent = String(Math.round(v.n))),
      scrollTrigger: { trigger: b, start: "top 85%" },
    })
  })

  ScrollTrigger.sort()
  ScrollTrigger.refresh()

  if (!fine) return

  /* cursor, magnetism, preview */
  addEventListener("pointermove", () => root.classList.add("has-cursor"), { once: true })
  const q = (el: Element, p: string, d: number) => gsap.quickTo(el, p, { duration: d, ease: "power3" })
  const dot = $(".cursor-dot") as HTMLElement
  const ring = $(".cursor-ring") as HTMLElement
  const peek = $(".peek") as HTMLElement
  const tilt = $(".peek-tilt") as HTMLElement
  const img = peek.querySelector("img") as HTMLImageElement
  const dx = q(dot, "x", 0.08)
  const dy = q(dot, "y", 0.08)
  const rx = q(ring, "x", 0.45)
  const ry = q(ring, "y", 0.45)
  const px = q(peek, "x", 0.7)
  const py = q(peek, "y", 0.7)
  const tx = q(tilt, "rotationY", 0.6)
  const ty = q(tilt, "rotationX", 0.6)
  let lastX = 0
  addEventListener(
    "pointermove",
    (e) => {
      const { clientX: x, clientY: y } = e
      dx(x)
      dy(y)
      rx(x)
      ry(y)
      const w = peek.offsetWidth
      const h = (w * 440) / 640
      px(Math.min(x + 28, innerWidth - w - 16))
      py(Math.min(Math.max(y - h / 2, 16), innerHeight - h - 16))
      tx(gsap.utils.clamp(-14, 14, (x - lastX) * 0.8))
      ty((y / innerHeight - 0.5) * -14)
      lastX = x
      ring.classList.toggle("on", !!(e.target as Element | null)?.closest("a, button"))
    },
    { passive: true }
  )
  const show = (r: HTMLElement) => {
    if (img.getAttribute("src") !== r.dataset.image) {
      img.src = r.dataset.image ?? ""
      peek.classList.remove("wipe")
      void peek.offsetWidth
      peek.classList.add("wipe")
    }
    gsap.to(peek, { opacity: 1, duration: 0.3 })
  }
  const hide = () => gsap.to(peek, { opacity: 0, duration: 0.3 })
  $$(".row").forEach((r) => {
    r.addEventListener("pointerenter", () => show(r))
    r.addEventListener("pointerleave", hide)
    r.addEventListener("focusin", () => {
      const b = r.getBoundingClientRect()
      gsap.set(peek, { x: innerWidth * 0.6, y: Math.max(16, b.top - 40) })
      show(r)
    })
    r.addEventListener("focusout", hide)
  })
  addEventListener(
    "scroll",
    () => {
      const r = $(".row:hover")
      if (r) show(r)
      else hide()
      ring.classList.toggle("on", !!$("a:hover, button:hover"))
    },
    { passive: true }
  )
  $$(".magnetic").forEach((b) => {
    const x = q(b, "x", 0.5)
    const y = q(b, "y", 0.5)
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect()
      x((e.clientX - r.left - r.width / 2) * 0.25)
      y((e.clientY - r.top - r.height / 2) * 0.4)
    })
    b.addEventListener("pointerleave", () => {
      x(0)
      y(0)
    })
  })
}
