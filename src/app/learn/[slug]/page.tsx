import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicView } from "../../../features/learn/TopicView";
import { getTopic, topics } from "../../../features/learn/topics";

type Params = { slug: string };

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTopic(slug);
  return t
    ? { title: `${t.title} | TECH BY AFRICA`, description: t.summary }
    : { title: "Topic not found | TECH BY AFRICA" };
}

export default async function TopicPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();
  return <TopicView topic={topic} others={topics.filter((t) => t.slug !== topic.slug)} />;
}
