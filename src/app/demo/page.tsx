import type { Metadata } from "next";
import { LoveDemo } from "@/components/demo/LoveDemo";
import { demoCouples } from "@/components/demo/demoData";

export const metadata: Metadata = { title: "Демо LOVE · CHAINSO" };

export default function DemoPage() {
  return <LoveDemo couple={demoCouples[0]} />;
}
