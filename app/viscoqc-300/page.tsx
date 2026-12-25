import type { Metadata } from "next";
import ViscoQc300GuideView from "@/components/ViscoQc300GuideView";

export const metadata: Metadata = {
  title: "ViscoQC 300, Spindles & Krebs Guide · Machine Colorants",
};

export default function ViscoQc300Page() {
  return <ViscoQc300GuideView />;
}
