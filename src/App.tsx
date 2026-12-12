import { useEffect, useRef } from "react"

import { About } from "@/components/About"
import { Contact } from "@/components/Contact"
import { Header } from "@/components/Header"
import { Hero } from "@/components/Hero"
import { Work } from "@/components/Work"
import { CONFIG } from "@/data/config"
import { initSite } from "@/lib/site"

export function App() {
  const started = useRef(false)

  useEffect(() => {
    // site.ts is imperative and installs global listeners, so run it once
    if (started.current) return
    started.current = true
    initSite()
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="loader" aria-hidden="true">
        <div className="mask">
          <span className="loader-name">{CONFIG.name}</span>
        </div>
        <span className="loader-count">0%</span>
      </div>

      <Header />

      <main id="main">
        <Hero />
        <About />
        <Work />
        <Contact />
      </main>

      <noscript>
        <p className="ns">Email {CONFIG.email} or see github.com/Arpansharma7.</p>
      </noscript>

      <div className="cursor-dot" aria-hidden="true" />
      <div className="cursor-ring" aria-hidden="true" />
    </>
  )
}

export default App
