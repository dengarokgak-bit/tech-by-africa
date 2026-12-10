import Link from "next/link";
import type { Level, Topic } from "./types";

const sections = [
  { id: "what", label: "What it is" },
  { id: "history", label: "History" },
  { id: "build", label: "What you can build" },
  { id: "careers", label: "Careers" },
  { id: "projects", label: "Project ideas" },
  { id: "inspired", label: "Be inspired" },
  { id: "learn", label: "Start learning" },
];

const levels: Level[] = ["Beginner", "Intermediate", "Advanced"];

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function TopicView({ topic, others }: { topic: Topic; others: Topic[] }) {
  return (
    <div className="section-container dev-page dev-profile">
      <Link href="/learn" className="text-link">&larr; All topics</Link>

      <p className="eyebrow" style={{ marginTop: 26 }}><span className="status-dot" />LEARN</p>
      <h1 className="dev-title">{topic.title}</h1>
      <p className="dev-intro" style={{ marginBottom: 0 }}>{topic.summary}</p>

      <nav aria-label="On this page">
        <ul className="lr-toc">
          {sections.map((s) => (<li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>))}
        </ul>
      </nav>

      <section className="dev-block" id="what">
        <h2>What is {topic.title.toLowerCase()}?</h2>
        <div className="lr-prose">
          {topic.whatIs.map((p) => (<p key={p}>{p}</p>))}
        </div>
        <p className="lr-analogy">{topic.analogy}</p>
        <h3 className="lr-sub">Words you will hear</h3>
        <dl className="lr-terms">
          {topic.terms.map((t) => (
            <div key={t.term}><dt>{t.term}</dt><dd>{t.meaning}</dd></div>
          ))}
        </dl>
      </section>

      <section className="dev-block" id="history">
        <h2>A short history</h2>
        <ol className="lr-timeline">
          {topic.history.map((h) => (
            <li key={h.year + h.title}>
              <span className="lr-year">{h.year}</span>
              <h3>{h.title}</h3>
              <p>{h.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="dev-block" id="build">
        <h2>What you can build</h2>
        <div className="lr-grid">
          {topic.build.map((b) => (
            <article key={b.title} className="lr-card">
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dev-block" id="careers">
        <h2>Careers you can follow</h2>
        <div className="lr-grid">
          {topic.careers.map((c) => (
            <article key={c.title} className="lr-card">
              <h3>{c.title}</h3>
              <p>{c.does}</p>
              <ul className="dev-chips" aria-label="Skills">
                {c.skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
              </ul>
            </article>
          ))}
        </div>
        <p className="dev-note">{topic.careerNote}</p>
      </section>

      <section className="dev-block" id="projects">
        <h2>Project ideas to build</h2>
        {levels.map((level) => {
          const items = topic.projects.filter((p) => p.level === level);
          if (items.length === 0) return null;
          return (
            <div key={level} className="lr-level">
              <h3 className="lr-sub">{level}</h3>
              <div className="lr-grid">
                {items.map((p) => (
                  <article key={p.title} className="lr-card">
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                    <ul className="dev-chips" aria-label="Skills used">
                      {p.skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="dev-block" id="inspired">
        <h2>Be inspired</h2>
        <div className="lr-grid">
          {topic.stories.map((s) => (
            <article key={s.title} className="lr-card lr-story">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        {topic.closing && (
          <div className="inv-panel" style={{ marginTop: 22 }}>
            <h3 className="lr-sub" style={{ marginTop: 0 }}>{topic.closing.title}</h3>
            <p className="dev-bio" style={{ margin: 0 }}>{topic.closing.text}</p>
          </div>
        )}
      </section>

      <section className="dev-block" id="learn">
        <h2>Start learning</h2>
        <ul className="lr-resources">
          {topic.resources.map((r) => (
            <li key={r.url}>
              <a className="text-link" href={r.url} target="_blank" rel="noopener noreferrer">{r.name} ↗</a>
              <span className="dev-meta"> {host(r.url)}</span>
              <p>{r.note}</p>
            </li>
          ))}
        </ul>
        <p className="dev-note">
          These sites are known for free learning material. Check each one for its current terms, because free
          offers can change.
        </p>
      </section>

      <section className="dev-block">
        <div className="inv-panel" style={{ maxWidth: "none" }}>
          <h3 className="lr-sub" style={{ marginTop: 0 }}>Ready to put it to work?</h3>
          <p className="dev-bio" style={{ margin: "0 0 18px" }}>
            Build a profile that shows your skills and projects, or find developers who already have them.
          </p>
          <div className="hero-actions">
            <Link href="/join" className="button-primary">Create your profile ↗</Link>
            <Link href="/developers" className="button-secondary">Browse developers</Link>
          </div>
        </div>
        <h3 className="lr-sub" style={{ marginTop: 34 }}>Keep learning</h3>
        <div className="hero-actions">
          {others.map((o) => (
            <Link key={o.slug} href={`/learn/${o.slug}`} className="button-secondary">{o.title} →</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
