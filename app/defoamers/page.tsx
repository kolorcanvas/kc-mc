import type { Metadata } from "next";
import DefoamersView from "@/components/DefoamersView";

export const metadata: Metadata = {
  title: "Defoamers Guide (Water vs. Solvent) · Machine Colorants",
};

export default function DefoamersPage() {
  return <DefoamersView />;
}
