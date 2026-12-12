import { ShaderAnimation } from "@/components/ui/shader-lines"
import { CONFIG } from "@/data/config"

export function About() {
  return (
    <section className="about" id="about" aria-labelledby="h-about">
      <div className="about-shader" aria-hidden="true">
        <ShaderAnimation />
      </div>
      <div className="about-inner">
        <div className="statement">
          <h2 id="h-about">{CONFIG.statement}</h2>
        </div>
        <div className="bio">
          {CONFIG.bio.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <dl className="stack">
          {Object.entries(CONFIG.stack).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {v.map((x) => (
                  <span key={x}>
                    <i>{x}</i>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <div className="open">
          <h3>On GitHub</h3>
          <ul className="repos">
            {CONFIG.repos.map((r) => (
              <li key={r.name}>
                <a className="u" href={r.url}>
                  {r.name}
                </a>
                <span>{r.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
