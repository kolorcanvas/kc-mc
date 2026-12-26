import type { Metadata } from "next";
import PricingView from "@/components/PricingView";

export const metadata: Metadata = {
  title: "Raw Material & Paste Pricing (₹/kg) · Machine Colorants",
};

export default function PricingPage() {
  return <PricingView />;
}
