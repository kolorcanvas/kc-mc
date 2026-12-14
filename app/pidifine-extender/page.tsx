import type { Metadata } from "next";
import PidifineExtenderView from "@/components/PidifineExtenderView";

export const metadata: Metadata = {
  title: "Pidifine Extender-Base Studio · Single Talc Base Converter",
};

export default function PidifineExtenderPage() {
  return <PidifineExtenderView />;
}
