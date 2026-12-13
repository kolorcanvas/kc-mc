import type { Metadata } from "next";
import PdfLibraryView from "@/components/PdfLibraryView";

export const metadata: Metadata = {
  title: "PDF Library (35 Docs)",
};

export default function PdfsPage() {
  return <PdfLibraryView />;
}
