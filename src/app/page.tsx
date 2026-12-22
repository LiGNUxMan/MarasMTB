import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
import { Intro } from "@/features/home/Intro";
import { Catalog } from "@/features/home/Catalog";
import { Community } from "@/features/home/Community";
import "@/features/home/styles-0.css";
export const metadata = { title: "MarasMTB - Portal de herramientas" };
export default function Page() {
  return (
    <>
      <div className={"wrap"}>
        <Intro />
        <main>
          <div className={"eyebrow"}>{"Un solo punto de partida"}</div>
          <h1>
            <span className={"hero-blue"}>{"Todo para salir"}</span>
            <br />
            <span className={"hero-white"}>{"a rodar mejor."}</span>
          </h1>
          <p className={"intro"}>
            {
              "Acceso rápido a las herramientas y recursos que estamos creando y desarrollando constantemente para "
            }
            <span className={"brand-lock"}>{"MarasMTB XCM 🚴‍♀️🚴‍♂️"}</span>
            {". Este portal irá creciendo junto al grupo y las salidas."}
          </p>
          <div className={"section-head"}>
            <h2>{"Herramientas"}</h2>
          </div>
          <Catalog />
          <Community />
          <section className="maras-actions">
            <a href="/salidas/">Próximas salidas</a>
          </section>
        </main>
        <SiteFooter tool="home" />
      </div>
    </>
  );
}
