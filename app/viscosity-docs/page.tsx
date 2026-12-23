import React, { Suspense } from "react";
import type { Metadata } from "next";
import ViscosityDocsView from "@/components/ViscosityDocsView";

export const metadata: Metadata = {
  title: "Viscosity & Pumpability Docs Guide · Patent & Dispenser Study Notes",
};

export default function ViscosityDocsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-500">
          Loading viscosity &amp; dispenser study guide...
        </div>
      }
    >
      <ViscosityDocsView />
    </Suspense>
  );
}
