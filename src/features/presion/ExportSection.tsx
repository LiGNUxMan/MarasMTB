import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function ExportSection() {
  return (
    <section className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
      <button
        type={"button"}
        id={"btn-copy-whatsapp"}
        className={
          "flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] transition-all shadow-lg shadow-emerald-950/50 cursor-pointer"
        }
      >
        <svg
          className={"w-5 h-5"}
          viewBox={"0 0 24 24"}
          fill={"none"}
          stroke={"currentColor"}
          strokeWidth={"2.2"}
          strokeLinecap={"round"}
          strokeLinejoin={"round"}
        >
          <rect
            x={"9"}
            y={"9"}
            width={"13"}
            height={"13"}
            rx={"2"}
            ry={"2"}
          ></rect>
          <path
            d={"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"}
          ></path>
        </svg>
        <span>{"Copiar para WhatsApp"}</span>
      </button>
      <button
        type={"button"}
        id={"btn-download-png"}
        className={
          "btn-download-png flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.99] transition-all shadow-lg cursor-pointer"
        }
      >
        <svg
          className={"download-arrow-icon"}
          viewBox={"0 0 24 24"}
          fill={"none"}
          stroke={"currentColor"}
          strokeWidth={"2.2"}
          strokeLinecap={"round"}
          strokeLinejoin={"round"}
          aria-hidden={"true"}
        >
          <path d={"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}></path>
          <polyline points={"7 10 12 15 17 10"}></polyline>
          <line x1={"12"} y1={"15"} x2={"12"} y2={"3"}></line>
        </svg>
        <span>{"Descargar gráfico en PNG"}</span>
      </button>
    </section>
  );
}
