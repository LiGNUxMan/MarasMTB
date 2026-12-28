import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
import { Header } from "@/features/presion/Header";
import { BikeSelector } from "@/features/presion/BikeSelector";
import { Weight } from "@/features/presion/Weight";
import { Tires } from "@/features/presion/Tires";
import { Terrain } from "@/features/presion/Terrain";
import { Results } from "@/features/presion/Results";
import { Schematic } from "@/features/presion/Schematic";
import { ExportSection } from "@/features/presion/ExportSection";
import { Notes } from "@/features/presion/Notes";
import "@/features/presion/styles-0.css";
import "@/styles/tool-theme.css";
import "@/features/presion/styles-2.css";
import "@/styles/tool-controls.css";
import FeatureRuntime from "@/components/FeatureRuntime";
export const metadata = {
  title: "Calculadora de Presión de Neumáticos — MarasMTB XCM",
};
export default function Page() {
  return (
    <>
      <div className="pressure-page min-h-screen flex flex-col antialiased selection:bg-amber-500/30 selection:text-amber-200">
        <Header />
        <main
          className={
            "flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 pb-6 sm:pt-4 sm:pb-8 space-y-6"
          }
        >
          <BikeSelector />
          <div className={"grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"}>
            <div className={"lg:col-span-5 space-y-5"}>
              <Weight />
              <Tires />
              <Terrain />
            </div>
            <div className={"lg:col-span-7 space-y-5"}>
              <Results />
              <Schematic />
              <ExportSection />
              <Notes />
            </div>
          </div>
        </main>
        <SiteFooter tool="presion" />
        <div
          id={"toast-message"}
          className={
            "hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-slate-900 border border-amber-500/50 text-white text-sm font-semibold shadow-2xl flex items-center gap-2.5"
          }
        >
          <span className={"w-2.5 h-2.5 rounded-full bg-emerald-400"}></span>
          <span id={"toast-text"}>{"Copiado al portapapeles"}</span>
        </div>
      </div>
      <FeatureRuntime feature="presion" />
    </>
  );
}
