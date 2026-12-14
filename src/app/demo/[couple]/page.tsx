import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoveDemo } from "@/components/demo/LoveDemo";
import { demoCouples } from "@/components/demo/demoData";

export const metadata: Metadata = { title: "Демо пары · CHAINSO LOVE" };
export const dynamicParams = false;

export function generateStaticParams() {
  return demoCouples.map(({ slug }) => ({ couple: slug }));
}

export default async function CouplePage({ params }: { params: Promise<{ couple: string }> }) {
  const { couple } = await params;
  const selected = demoCouples.find(({ slug }) => slug === couple);
  if (!selected) notFound();
  return <LoveDemo key={couple} couple={selected} />;
}
