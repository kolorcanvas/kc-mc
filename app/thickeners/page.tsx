import type { Metadata } from "next";
import ThickenersView from "@/components/ThickenersView";

export const metadata: Metadata = {
  title: "Thickeners (Water vs. Solvent)",
};

export default function ThickenersPage() {
  return <ThickenersView />;
}
