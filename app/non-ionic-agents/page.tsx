import type { Metadata } from "next";
import NonIonicAgentsView from "@/components/NonIonicAgentsView";

export const metadata: Metadata = {
  title: "Non-Ionic Wetters Guide",
};

export default function NonIonicAgentsPage() {
  return <NonIonicAgentsView />;
}
