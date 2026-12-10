import Link from "next/link";
import { DeveloperCard } from "../features/developers/DeveloperCard";
import { getDevelopers } from "../features/developers/data";

const categories = [
  { icon: "⌘", title: "Software Development", detail: "Web, mobile and backend engineering" },
  { icon: "✳", title: "AI & Data Science", detail: "Artificial intelligence and analytics" },
  { icon: "◇", title: "UI/UX Design", detail: "Digital products and experiences" },
  { icon: "⌁", title: "Cybersecurity", detail: "Security and infrastructure" },
];

const learnHref: Record<string, string> = {
  "Software Development": "/learn/software-development",
  "AI & Data Science": "/learn/artificial-intelligence",
};

const opportunities = [
  { type: "FREELANCE", title: "Find your next development project", detail: "Connect with clients looking for African technology talent.", tag: "Freelance work", icon: "↗" },
  { type: "COLLABORATION", title: "Build something with other developers", detail: "Find co-founders, technical partners and creative teams.", tag: "Partnerships", icon: "⌘" },
  { type: "CAREERS", title: "Discover your next career opportunity", detail: "Explore employment and internship opportunities.", tag: "Careers", icon: "◎" },
];

export default function Home() {
  const featured = getDevelopers().slice(0, 3);

  return (
    <main>
      <section className="hero hero-solo section-container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" />
            AFRICA&apos;S TECHNOLOGY NETWORK
          </div>

          <h1>
            Africa has the talent.
            <br />
            <span>The world needs to see it.</span>
          </h1>

          <p className="hero-description">
            A place for African developers, designers, entrepreneurs
            and technology businesses to connect, collaborate and
            discover opportunities without borders.
          </p>

          <div className="hero-actions">
            <Link href="/profile/create" className="button-primary">
              I&apos;m a developer <span>↗</span>
            </Link>
            <Link href="/hire" className="button-secondary">
              I want to hire <span>→</span>
            </Link>
          </div>

          <div className="hero-note">
            <span className="avatar-stack">
              <span>A</span><span>K</span><span>T</span>
            </span>
            <p>Built for the people shaping Africa&apos;s digital future.</p>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div><strong>01</strong><span>One connected network</span></div>
        <div><strong>54</strong><span>Africa&apos;s countries</span></div>
        <div><strong>∞</strong><span>Possibilities to create</span></div>
      </section>

      <section className="content-section section-container" id="developers">
        <div className="section-heading">
          <div>
            <div className="eyebrow">DISCOVER THE TALENT</div>
            <h2>Skills without borders.</h2>
            <p>Find the people who can turn your next idea into reality.</p>
          </div>
          <Link href="/developers" className="text-link">Explore developers ↗</Link>
        </div>

        <div className="category-grid">
          {categories.map((item) => (
            <Link href={learnHref[item.title] ?? "/developers"} className="category-card" key={item.title}>
              <span className="category-icon">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <span className="card-arrow">↗</span>
            </Link>
          ))}
        </div>

        <div className="featured-head">
          <h3>Featured developers</h3>
          <Link href="/developers" className="text-link">See all ↗</Link>
        </div>
        <div className="dev-grid">
          {featured.map((d) => (
            <DeveloperCard key={d.id} developer={d} />
          ))}
        </div>
      </section>

      <section className="opportunity-section" id="opportunities">
        <div className="section-container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">MAKE YOUR NEXT MOVE</div>
              <h2>Opportunity starts here.</h2>
              <p>More than connections. A network built to create real progress.</p>
            </div>
            <Link href="/opportunities" className="text-link">View opportunities ↗</Link>
          </div>

          <div className="opportunity-grid">
            {opportunities.map((item) => (
              <article className="opportunity-card" key={item.title}>
                <div className="opportunity-top">
                  <span>{item.type}</span>
                  <span className="opportunity-icon">{item.icon}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <div className="opportunity-bottom">
                  <span>{item.tag}</span>
                  <Link href="/opportunities" aria-label={`Explore ${item.tag}`}>↗</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section section-container" id="projects">
        <div className="section-heading">
          <div>
            <div className="eyebrow">IDEAS INTO REALITY</div>
            <h2>Show the world what you&apos;re building.</h2>
            <p>Give your projects a home and find people who believe in your ideas.</p>
          </div>
          <Link href="/projects" className="text-link">Explore projects ↗</Link>
        </div>

        <div className="project-placeholder">
          <div className="project-placeholder-icon">✳</div>
          <h3>Your next big project belongs here.</h3>
          <p>Discover African innovation, showcase your work and find collaborators.</p>
          <Link href="/register" className="button-secondary">Publish your project ↗</Link>
        </div>
      </section>

      <section className="community-section" id="community">
        <div className="section-container community-inner">
          <div>
            <div className="eyebrow">MORE THAN A PLATFORM</div>
            <h2>Great things happen when we build together.</h2>
            <p>
              Share knowledge, meet ambitious people, exchange ideas
              and become part of a growing African technology community.
            </p>
            <Link href="/register" className="button-primary">
              Become part of the community ↗
            </Link>
          </div>
          <div className="community-art">
            <span>IDEAS</span>
            <span>PEOPLE</span>
            <span>INNOVATION</span>
            <strong>AFRICA<br />BUILDS.</strong>
          </div>
        </div>
      </section>
    </main>
  );
}