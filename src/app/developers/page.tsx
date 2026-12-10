import type { Metadata } from "next";
import { DeveloperDirectory } from "../../features/developers/DeveloperDirectory";
import { getDevelopers } from "../../features/developers/data";

export const metadata: Metadata = {
  title: "Developers | TECH BY AFRICA",
  description: "Find African developers, designers and engineers by country, skill, experience and availability.",
};

export default function DevelopersPage() {
  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />DEVELOPERS</p>
      <h1 className="dev-title">Find African tech talent</h1>
      <p className="dev-intro">
        Search by country, skill, experience and availability.
      </p>
      <DeveloperDirectory developers={getDevelopers()} />
    </div>
  );
}
