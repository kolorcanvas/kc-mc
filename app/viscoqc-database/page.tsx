import type { Metadata } from "next";
import ViscoQcDatabaseView from "@/components/ViscoQcDatabaseView";

export const metadata: Metadata = {
  title: "ViscoQC Bulk Capture & Database · Machine Colorants",
};

export default function ViscoQcDatabasePage() {
  return <ViscoQcDatabaseView />;
}
