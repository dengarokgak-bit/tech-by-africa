import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Create your profile | TECH BY AFRICA",
  description: "Choose whether you are a developer or looking to hire, and create your profile.",
};

const options = [
  {
    role: "developer",
    icon: "⌘",
    title: "I'm a developer",
    text: "Show your skills, projects and availability so clients can find and contact you.",
    cta: "Create developer profile",
    href: "/profile/create",
  },
  {
    role: "client",
    icon: "◎",
    title: "I want to hire",
    text: "Tell us what you need built and see the best-fit developers recommended for you.",
    cta: "Create client profile",
    href: "/hire",
  },
] as const;

export default function JoinPage() {
  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />CREATE YOUR PROFILE</p>
      <h1 className="dev-title">Which one are you?</h1>
      <p className="dev-intro">Pick the option that fits you. You can build your profile right away.</p>

      <div className="ch-grid">
        {options.map((o) => (
          <section key={o.role} className="ch-card">
            <span className="category-icon" aria-hidden="true">{o.icon}</span>
            <h2>{o.title}</h2>
            <p>{o.text}</p>
            <Link href={o.href} className="button-primary">{o.cta} ↗</Link>
            <p className="ch-account">
              Already have an account? <Link href={`/sign-in?as=${o.role}`} className="text-link">Sign in</Link>
              {" · "}
              <Link href={`/sign-in?mode=create&as=${o.role}`} className="text-link">Create account</Link>
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
