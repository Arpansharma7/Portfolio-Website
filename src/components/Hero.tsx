import { CONFIG } from "@/data/config"

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="h-name">
      <canvas id="hero-canvas" aria-hidden="true" />
      <p className="position">{CONFIG.position}</p>
      <div className="intro">
        <p>{CONFIG.intro}</p>
      </div>
      <h1 id="h-name">
        <span>{CONFIG.first}</span> <span className="sr">{CONFIG.last}</span>
      </h1>
    </section>
  )
}
