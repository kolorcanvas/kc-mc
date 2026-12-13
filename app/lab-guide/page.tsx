import type { Metadata } from "next";
import LabGuideView from "@/components/LabGuideView";

export const metadata: Metadata = {
  title: "Lab Guide & Troubleshooting",
};

export default function LabGuidePage() {
  return <LabGuideView />;
}
