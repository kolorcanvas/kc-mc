import type { Metadata } from "next";
import ViscosityGuideView from "@/components/ViscosityGuideView";

export const metadata: Metadata = {
  title: "Viscosity & Pumpability Guide · Extenders & POS Colorants",
};

export default function ViscosityGuidePage() {
  return <ViscosityGuideView />;
}
