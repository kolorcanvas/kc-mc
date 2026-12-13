import type { Metadata } from "next";
import MixingGuideView from "@/components/MixingGuideView";

export const metadata: Metadata = {
  title: "Mixing & Grinding SOPs (0→100)",
};

export default function MixingPage() {
  return <MixingGuideView />;
}
