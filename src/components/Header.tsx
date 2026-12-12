import { CONFIG } from "@/data/config"

export function Header() {
  return (
    <header className="bar">
      <a href="#top">{CONFIG.name}</a>
      <nav aria-label="Sections">
        <a className="u" href="#about">
          About
        </a>
        <a className="u" href="#work">
          Work
        </a>
        <a className="u" href="#contact">
          Contact
        </a>
      </nav>
    </header>
  )
}
