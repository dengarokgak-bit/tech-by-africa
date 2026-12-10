import type { Metadata } from "next";
import { HiringBuilder } from "../../features/hiring/HiringBuilder";

export const metadata: Metadata = {
  title: "Hire African tech talent | TECH BY AFRICA",
  description: "Tell us what you need and get the best-fit African developers recommended.",
};

export default function HirePage() {
  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />FOR CLIENTS</p>
      <h1 className="dev-title">Find the right developer</h1>
      <p className="dev-intro">
        Create your client profile and tell us what you need. We recommend the developers whose
        skills, availability and location fit best.
      </p>
      <HiringBuilder />
    </div>
  );
}
