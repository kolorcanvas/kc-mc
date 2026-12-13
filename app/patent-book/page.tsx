import type { Metadata } from "next";
import PatentBookView from "@/components/PatentBookView";

export const metadata: Metadata = {
  title: "Patent Book & Rules",
};

export default function PatentBookPage() {
  return <PatentBookView />;
}
