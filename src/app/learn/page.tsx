import type { Metadata } from "next";
import Link from "next/link";
import { topics } from "../../features/learn/topics";

export const metadata: Metadata = {
  title: "Learn | TECH BY AFRICA",
  description: "Learn what software, AI and databases are, where they came from, what you can build and the careers they open.",
};

export default function LearnPage() {
  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />LEARN</p>
      <h1 className="dev-title">Start your tech journey</h1>
      <p className="dev-intro">
        Plain-language guides to the skills behind African tech: what each one is, where it came from, what
        you can build with it, and the careers it opens. Pick a topic to begin.
      </p>
      <div className="lr-hub">
        {topics.map((t) => (
          <article key={t.slug} className="lr-hub-card">
            <span className="category-icon" aria-hidden="true">{t.icon}</span>
            <h2><Link href={`/learn/${t.slug}`}>{t.title}</Link></h2>
            <p>{t.summary}</p>
            <span className="text-link">Start learning ↗</span>
          </article>
        ))}
      </div>
    </div>
  );
}
