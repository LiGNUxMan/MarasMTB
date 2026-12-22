import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Header() {
  return (
    <header className={"hero"}>
      <div className={"hero-copy"}>
        <div className={"topline"}>
          <PortalBack />
          <div className={"brand-lockup"}>
            <BrandLogo />
            <span className={"brand-pill"}>
              {"MARASMTB XCM 🚴‍♂️🚴‍♀️ · NEUQUÉN CAPITAL"}
            </span>
          </div>
        </div>
        <h1>
          <svg viewBox={"0 0 64 64"} aria-hidden={"true"}>
            <path d={"M25 14h11l-2 8h-5l1.5-5H25z"} fill={"#f4a261"}></path>
            <path
              d={"M18 22h28l-3 30H21z"}
              fill={"none"}
              stroke={"#edf4f6"}
              strokeWidth={"4"}
              strokeLinejoin={"round"}
            ></path>
            <rect
              x={"26"}
              y={"27"}
              width={"12"}
              height={"3"}
              rx={"1.5"}
              fill={"#edf4f6"}
            ></rect>
            <path
              d={"M21.5 36c4-1.5 7 1.5 10.5 0s6.5-1.5 10.5 0L41 50H23z"}
              fill={"#f4a261"}
            ></path>
          </svg>
          {"\n          Hidratación y nutrición\n        "}
        </h1>
        <p>
          {
            "Planificá tus salidas, entrenos y competencias de una manera sencilla."
          }
        </p>
      </div>
    </header>
  );
}
