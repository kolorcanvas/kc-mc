import type { Metadata } from "next";
import PatentFormulationsView from "@/components/PatentFormulationsView";

export const metadata: Metadata = {
  title: "Formulations · All Patents",
};

export default function FormulationsPage() {
  return <PatentFormulationsView />;
}
