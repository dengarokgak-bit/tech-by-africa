import type { Metadata } from "next";
import Link from "next/link";
import { ClientDirectory } from "../../features/clients/ClientDirectory";
import { getClients } from "../../features/clients/data";

export const metadata: Metadata = {
  title: "Clients | TECH BY AFRICA",
  description: "See who is hiring African tech talent, and what they need built.",
};

export default function ClientsPage() {
  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />CLIENTS</p>
      <h1 className="dev-title">See who is hiring</h1>
      <p className="dev-intro">
        Browse clients by country, the kind of work they need and how they want to work. Open a
        client to see what they are looking for and the developers who fit best.
      </p>
      <p className="dev-intro" style={{ marginTop: -14 }}>
        Hiring yourself? <Link href="/hire" className="text-link">Create your client profile ↗</Link>
      </p>
      <ClientDirectory clients={getClients()} />
    </div>
  );
}
