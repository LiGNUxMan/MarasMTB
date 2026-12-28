import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Community() {
  return (
    <section className={"community"} aria-labelledby={"community-title"}>
      <div className={"community-logo"}>
        <img src={"/marasmtb-logo.png"} alt={"Logo de MarasMTB XCM"} />
      </div>
      <div className={"community-copy"}>
        <div className={"eyebrow"}>{"Comunidad MarasMTB XCM 🚴‍♀️🚴‍♂️"}</div>
        <h2 id={"community-title"}>{"Rodamos en grupo."}</h2>
        <p>{"Escaneá el QR o hacé clic en el botón para entrar al grupo."}</p>
        <a
          className={"fb-link"}
          href={"https://www.facebook.com/groups/marasmtb"}
          target={"_blank"}
          rel={"noopener noreferrer"}
        >
          <span className={"fb-mark"} aria-hidden={"true"}>
            {"f"}
          </span>
          {" Ir al grupo de Facebook "}
          <span aria-hidden={"true"}>{"↗"}</span>
        </a>
      </div>
      <div className={"qr-frame"}>
        <img
          src={"/marasmtb-facebook-qr.png"}
          alt={"Código QR para unirse al grupo de Facebook de MarasMTB"}
        />
      </div>
    </section>
  );
}
