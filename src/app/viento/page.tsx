import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
import { Header } from "@/features/viento/Header";
import { Parameters } from "@/features/viento/Parameters";
import { Details } from "@/features/viento/Details";
import { Results } from "@/features/viento/Results";
import { ChartSection } from "@/features/viento/ChartSection";
import "@/features/viento/styles-0.css";
import "@/styles/tool-theme.css";
import "@/styles/tool-controls.css";
import FeatureRuntime from "@/components/FeatureRuntime";
export const metadata = {
  title: "Equivalencia Viento de Frente vs. Pendiente | MarasMTB XCM",
};
export default function Page() {
  return (
    <>
      <div className={"container"}>
        <Header />
        <Parameters />
        <Details />
        <Results />
        <ChartSection />
        <SiteFooter tool="viento" />
      </div>
      <div className={"toast"} id={"toastMsg"}>
        {"Imagen PNG generada para WhatsApp"}
      </div>
      <FeatureRuntime feature="viento" />
    </>
  );
}
