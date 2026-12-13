import type { Metadata } from "next";
import FormulatorApp from "@/components/FormulatorApp";

export const metadata: Metadata = {
  title: "Formulator Studio · Machine Colorants",
};

export default function StudioPage() {
  return <FormulatorApp />;
}
