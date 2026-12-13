import type { Metadata } from "next";
import OwnTwoBaseView from "@/components/OwnTwoBaseView";

export const metadata: Metadata = {
  title: "Own Two-Base System",
};

export default function TwoBasePage() {
  return <OwnTwoBaseView />;
}
