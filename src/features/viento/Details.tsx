import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Details() {
  return (
    <div className={"drawer-box"} id={"cdaDrawer"}>
      <div style={{ maxWidth: "640px" }}>
        <strong style={{ color: "var(--text-main)" }}>
          {
            "Explicación sobre el CdA (Coeficiente aerodinámico × Área frontal):"
          }
        </strong>
        <br />
        {"\n        • "}
        <strong>{"MTB erguido:"}</strong>
        <code>{"0.35 – 0.40 m²"}</code>
        {" (manillar ancho y postura alta)."}
        <br />
        {"\n        • "}
        <strong>{"Ruta agachado:"}</strong>
        <code>{"0.25 – 0.30 m²"}</code>
        {" · "}
        <strong>{"Contrarreloj / Aero:"}</strong>
        <code>{"~0.22 m²"}</code>
        {".\n      "}
      </div>
      <div className={"atmos-controls"}>
        <label className={"atmos-item"}>
          <span>{"Presión:"}</span>
          <input
            type={"number"}
            id={"pressureInput"}
            defaultValue={"1021.2"}
            min={"800"}
            max={"1100"}
            step={"0.1"}
          />
          <span>{"hPa"}</span>
        </label>
        <label className={"atmos-item"}>
          <span>{"Temp:"}</span>
          <input
            type={"number"}
            id={"tempInput"}
            defaultValue={"20"}
            min={"-20"}
            max={"50"}
            step={"0.5"}
          />
          <span>{"°C"}</span>
        </label>
        <label className={"atmos-item"}>
          <span>{"Densidad aire (ρ):"}</span>
          <input
            type={"number"}
            id={"rhoInput"}
            defaultValue={"1.00"}
            min={"0.80"}
            max={"1.40"}
            step={"0.01"}
          />
          <span>{"kg/m³"}</span>
        </label>
        <label className={"atmos-item"}>
          <span>{"Gravedad (g):"}</span>
          <input
            type={"number"}
            id={"gravityInput"}
            defaultValue={"9.81"}
            min={"9.70"}
            max={"9.90"}
            step={"0.01"}
          />
          <span>{"m/s²"}</span>
        </label>
      </div>
    </div>
  );
}
