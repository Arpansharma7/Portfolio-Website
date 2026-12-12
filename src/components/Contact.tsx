import { CONFIG } from "@/data/config"

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="h-contact">
      <h2 id="h-contact">Got a model that misbehaves?</h2>
      <p>Or a backend that is slow. Email is the quickest way to reach me.</p>
      <a className="mail magnetic" href={`mailto:${CONFIG.email}`}>
        {CONFIG.email}
      </a>
      <footer>
        <ul className="links">
          {CONFIG.links.map((l) => (
            <li key={l.name}>
              <a className="u" href={l.url}>
                {l.name}
              </a>
            </li>
          ))}
        </ul>
        <p>
          <span>{CONFIG.name}</span>, <span>{CONFIG.location}</span>
        </p>
      </footer>
    </section>
  )
}
