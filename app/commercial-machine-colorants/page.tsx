import CommercialColorantsView from "@/components/CommercialColorantsView";

export const metadata = {
  title: "Commercial Machine Colorants — Pigment & Viscosity Library",
  description:
    "Ready-to-use Commercial Machine Colorants benchmark library storing multi-spindle Anton Paar ViscoQC 300 scans, Spectrophotometer Reflectance & K/S curves, pigment numbers, SG, pH, Solids, and datasheets.",
};

export default function CommercialMachineColorantsPage() {
  return <CommercialColorantsView />;
}
