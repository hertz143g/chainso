import type { Metadata } from "next";
import { KidsDemo } from "@/components/demo/LoveDemo";

export const metadata: Metadata = { title: "Детство Веры · CHAINSO" };

export default function ChildDemoPage() {
  return <KidsDemo />;
}
