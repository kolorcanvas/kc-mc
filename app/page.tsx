import type { Metadata } from "next";
import HomeDashboardView from "@/components/HomeDashboardView";

export const metadata: Metadata = {
  title: "Home · Zero VOC Machine Colorants",
};

export default function Home() {
  return <HomeDashboardView />;
}
