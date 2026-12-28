import { SiteFooter } from "@/components/SiteFooter";
import { PortalBack, BrandLogo } from "@/components/Brand";
export function Parameters() {
  return (
    <section className={"params-grid"} aria-label={"Parámetros de cálculo"}>
      <div className={"param-card"}>
        <div className={"param-head"}>
          <span className={"param-label"} id={"windDirectionLabel"}>
            {"Viento de Frente"}
          </span>
          <span className={"param-unit"}>{"km/h"}</span>
        </div>
        <div className={"stepper"}>
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"windInput"}
            data-step={"-5"}
            aria-label={"Restar 5 km/h"}
          >
            {"−"}
          </button>
          <input
            type={"number"}
            id={"windInput"}
            defaultValue={"40"}
            min={"0"}
            max={"100"}
            step={"1"}
          />
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"windInput"}
            data-step={"5"}
            aria-label={"Sumar 5 km/h"}
          >
            {"+"}
          </button>
        </div>
        <div className={"mini-pills"}>
          <button type={"button"} className={"mini-pill"} data-set-wind={"15"}>
            {"15"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-wind={"25"}>
            {"25"}
          </button>
          <button
            type={"button"}
            className={"mini-pill active"}
            data-set-wind={"40"}
          >
            {"40"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-wind={"55"}>
            {"55"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-wind={"70"}>
            {"70"}
          </button>
        </div>
      </div>
      <div className={"param-card"}>
        <div className={"param-head"}>
          <span className={"param-label"}>{"Velocidad Avance"}</span>
          <span className={"param-unit"}>{"km/h"}</span>
        </div>
        <div className={"stepper"}>
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"speedInput"}
            data-step={"-1"}
            aria-label={"Restar 1 km/h"}
          >
            {"−"}
          </button>
          <input
            type={"number"}
            id={"speedInput"}
            defaultValue={"20"}
            min={"5"}
            max={"70"}
            step={"1"}
          />
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"speedInput"}
            data-step={"1"}
            aria-label={"Sumar 1 km/h"}
          >
            {"+"}
          </button>
        </div>
        <div className={"mini-pills"}>
          <button type={"button"} className={"mini-pill"} data-set-speed={"15"}>
            {"15"}
          </button>
          <button
            type={"button"}
            className={"mini-pill active"}
            data-set-speed={"20"}
          >
            {"20"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-speed={"25"}>
            {"25"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-speed={"30"}>
            {"30"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-speed={"40"}>
            {"40"}
          </button>
        </div>
      </div>
      <div className={"param-card"}>
        <div className={"param-head"}>
          <span className={"param-label"}>{"Pendiente Real"}</span>
          <span className={"param-unit"}>{"%"}</span>
        </div>
        <div className={"stepper"}>
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"gradeInput"}
            data-step={"-1"}
            aria-label={"Restar 1%"}
          >
            {"−"}
          </button>
          <input
            type={"number"}
            id={"gradeInput"}
            defaultValue={"0"}
            min={"-25"}
            max={"30"}
            step={"0.5"}
          />
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"gradeInput"}
            data-step={"1"}
            aria-label={"Sumar 1%"}
          >
            {"+"}
          </button>
        </div>
        <div className={"mini-pills"}>
          <button
            type={"button"}
            className={"mini-pill"}
            data-set-grade={"-10"}
          >
            {"-10"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-grade={"-5"}>
            {"-5"}
          </button>
          <button
            type={"button"}
            className={"mini-pill active"}
            data-set-grade={"0"}
          >
            {"0"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-grade={"5"}>
            {"+5"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-grade={"10"}>
            {"+10"}
          </button>
        </div>
      </div>
      <div className={"param-card"}>
        <div className={"param-head"}>
          <span className={"param-label"}>{"Peso Ciclista"}</span>
          <span className={"param-unit"}>{"kg"}</span>
        </div>
        <div className={"stepper"}>
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"riderInput"}
            data-step={"-1"}
            aria-label={"Restar 1 kg"}
          >
            {"−"}
          </button>
          <input
            type={"number"}
            id={"riderInput"}
            defaultValue={"82"}
            min={"35"}
            max={"160"}
            step={"0.5"}
          />
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"riderInput"}
            data-step={"1"}
            aria-label={"Sumar 1 kg"}
          >
            {"+"}
          </button>
        </div>
        <div className={"mini-pills"}>
          <button type={"button"} className={"mini-pill"} data-set-rider={"65"}>
            {"65"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-rider={"75"}>
            {"75"}
          </button>
          <button
            type={"button"}
            className={"mini-pill active"}
            data-set-rider={"82"}
          >
            {"82"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-rider={"90"}>
            {"90"}
          </button>
        </div>
      </div>
      <div className={"param-card"}>
        <div className={"param-head"}>
          <span className={"param-label"}>{"Peso Bicicleta"}</span>
          <span className={"param-unit"}>{"kg"}</span>
        </div>
        <div className={"stepper"}>
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"bikeInput"}
            data-step={"-0.5"}
            aria-label={"Restar 0.5 kg"}
          >
            {"−"}
          </button>
          <input
            type={"number"}
            id={"bikeInput"}
            defaultValue={"13.5"}
            min={"5"}
            max={"30"}
            step={"0.5"}
          />
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"bikeInput"}
            data-step={"0.5"}
            aria-label={"Sumar 0.5 kg"}
          >
            {"+"}
          </button>
        </div>
        <div className={"mini-pills"}>
          <button type={"button"} className={"mini-pill"} data-set-bike={"9.5"}>
            {"9.5"}
          </button>
          <button
            type={"button"}
            className={"mini-pill"}
            data-set-bike={"11.5"}
          >
            {"11.5"}
          </button>
          <button
            type={"button"}
            className={"mini-pill active"}
            data-set-bike={"13.5"}
          >
            {"13.5"}
          </button>
          <button
            type={"button"}
            className={"mini-pill"}
            data-set-bike={"15.5"}
          >
            {"15.5"}
          </button>
        </div>
      </div>
      <div className={"param-card"}>
        <div className={"param-head"}>
          <span className={"param-label"}>{"Aerodinámica CdA"}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span className={"param-unit"}>{"m²"}</span>
            <button
              type={"button"}
              className={"info-btn"}
              id={"cdaInfoBtn"}
              title={"Explicación de CdA y ajustes atmosféricos"}
            >
              {"?"}
            </button>
          </div>
        </div>
        <div className={"stepper"}>
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"cdaInput"}
            data-step={"-0.01"}
            aria-label={"Restar 0.01 CdA"}
          >
            {"−"}
          </button>
          <input
            type={"number"}
            id={"cdaInput"}
            defaultValue={"0.35"}
            min={"0.15"}
            max={"0.65"}
            step={"0.01"}
          />
          <button
            type={"button"}
            className={"step-btn"}
            data-target={"cdaInput"}
            data-step={"0.01"}
            aria-label={"Sumar 0.01 CdA"}
          >
            {"+"}
          </button>
        </div>
        <div className={"mini-pills"}>
          <button
            type={"button"}
            className={"mini-pill active"}
            data-set-cda={"0.35"}
          >
            {"MTB 0.35"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-cda={"0.30"}>
            {"Gravel 0.30"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-cda={"0.26"}>
            {"Ruta 0.26"}
          </button>
          <button type={"button"} className={"mini-pill"} data-set-cda={"0.22"}>
            {"Aero 0.22"}
          </button>
        </div>
      </div>
    </section>
  );
}
