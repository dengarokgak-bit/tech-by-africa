import type { Metadata } from "next";
import { ProfileBuilder } from "../../../features/profile/ProfileBuilder";

export const metadata: Metadata = {
  title: "Build your profile | TECH BY AFRICA",
  description: "Create your developer profile: photo, skills, projects, CV and credentials.",
};

export default function CreateProfilePage() {
  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />BUILD YOUR PROFILE</p>
      <h1 className="dev-title">Show clients who you are</h1>
      <p className="dev-intro">
        Fill in your details on the left and review how your profile looks on the right.
        It is a private draft for now: publishing opens when accounts are built.
      </p>
      <ProfileBuilder />
    </div>
  );
}
