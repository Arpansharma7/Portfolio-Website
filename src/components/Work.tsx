import { Fragment } from "react"
import { ArrowUpRight } from "lucide-react"

import { CONFIG } from "@/data/config"

/* wraps each measured percentage in a counter that site.ts animates */
function Outcome({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+)%/).map((part, i) =>
        i % 2 === 1 ? (
          <Fragment key={i}>
            <b className="n" data-to={part}>
              0
            </b>
            %
          </Fragment>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  )
}

export function Work() {
  return (
    <section className="work" id="work" aria-labelledby="h-work">
      <header className="work-head">
        <h2 id="h-work" className="split">
          Things I built, and what they measured.
        </h2>
      </header>
      <ol className="index">
        {CONFIG.projects.map((p, i) => (
          <li className="row" key={p.title} data-image={p.image}>
            <span className="num">0{i + 1}</span>
            <div>
              <h3>
                <a href={p.url}>{p.title}</a>
              </h3>
              <p className="meta">
                {p.role}
                <br />
                {p.stack}
              </p>
            </div>
            <div className="what">
              <p className="outcome">
                <Outcome text={p.outcome} />
              </p>
              {p.url ? (
                <a className="go u" href={p.url} aria-label={`Read the source of ${p.title}`}>
                  Read the source{" "}
                  <ArrowUpRight aria-hidden="true" className="inline-block size-[1em] align-[-0.1em]" />
                </a>
              ) : null}
              <img
                className="thumb"
                src={p.image}
                alt={`Diagram of the ${p.title} pipeline`}
                width={640}
                height={440}
                loading="lazy"
                decoding="async"
              />
            </div>
          </li>
        ))}
      </ol>
      <div className="peek" aria-hidden="true">
        <div className="peek-tilt">
          <img alt="" width={640} height={440} />
        </div>
      </div>
    </section>
  )
}
