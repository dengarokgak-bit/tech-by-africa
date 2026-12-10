import type { Client } from "./types";

// Demonstration data. Replaced by Supabase queries when accounts are built.
export const sampleClients: Client[] = [
  {
    id: "c1", slug: "grace-achieng", name: "Grace Achieng", organisation: "Lakeside Farmers Co-op",
    country: "Kenya", city: "Kisumu", projectType: "mobile-app", skills: ["Android", "Kotlin"],
    workType: "contract", experience: "mid",
    details: "We need an app for farmers to record daily milk and produce deliveries, working well on poor connections.",
  },
  {
    id: "c2", slug: "samuel-okafor", name: "Samuel Okafor", organisation: "Okafor Logistics",
    country: "Nigeria", city: "Lagos", projectType: "backend", skills: ["Node.js", "PostgreSQL", "REST APIs"],
    workType: "full-time", experience: "senior",
    details: "Hiring a backend developer to build the API behind our delivery tracking and payments.",
  },
  {
    id: "c3", slug: "fatima-hassan", name: "Fatima Hassan", organisation: "Nile Studio",
    country: "Egypt", city: "Cairo", projectType: "design", skills: ["UI/UX", "Figma"],
    workType: "freelance", experience: "any",
    details: "A freelance designer to redesign our booking app and build a simple design system.",
  },
  {
    id: "c4", slug: "thabo-mokoena", name: "Thabo Mokoena", organisation: "Karoo Health",
    country: "South Africa", city: "Cape Town", projectType: "website", skills: ["React", "Next.js"],
    workType: "contract", experience: "mid",
    details: "A fast, accessible website for our clinics, with online appointment requests.",
  },
  {
    id: "c5", slug: "esther-mukamana", name: "Esther Mukamana", organisation: "Kigali Learn",
    country: "Rwanda", city: "Kigali", projectType: "mobile-game", skills: ["Unity", "Android"],
    workType: "freelance", experience: "any",
    details: "Educational maths games for primary school pupils, running on low-cost Android phones.",
  },
  {
    id: "c6", slug: "david-tesfaye", name: "David Tesfaye", organisation: "",
    country: "Ethiopia", city: "Addis Ababa", projectType: "ai-data", skills: ["Python", "Machine learning"],
    workType: "full-time", experience: "senior",
    details: "Early-stage founder looking for a data and machine learning lead to join the team.",
  },
];
