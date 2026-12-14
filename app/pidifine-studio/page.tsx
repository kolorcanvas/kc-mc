import type { Metadata } from "next";
import PidifineStudioView from "@/components/PidifineStudioView";

export const metadata: Metadata = {
  title: "Pidifine POS Studio · Pigment Paste Converter",
};

export default function PidifineStudioPage() {
  return <PidifineStudioView />;
}
