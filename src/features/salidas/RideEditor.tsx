import { useEffect, useRef, useState } from "react";
import { fetchRideForecast } from "@/lib/weather.mjs";
import { storageEnabled } from "@/lib/firebase";
import {
  blankRide,
  clearWeather,
  difficultyLabel,
  meetingPoint,
  publicationInput,
  publicationState,
  publicationTime,
  rideSchema,
  type Ride,
  type RideRecord,
} from "./model";
import { gpxMetrics } from "./gpx";
import { RideCard } from "./RideCard";
import "./rides.css";

type Props = {
  record: RideRecord | null;
  busy: boolean;
  onSave?: (ride: Ride, gpx: File | null, photo: File | null) => Promise<void>;
};

const weatherFields = [
  ["tempC", "Temp. (°C)", -100, 70],
  ["windKmh", "Viento (km/h)", 0, 500],
  ["windDirection", "Dirección (°)", 0, 360],
] as const;

export function RideEditor({ record, busy, onSave }: Props) {
  const [ride, setRide] = useState<Ride>(() => record ?? blankRide());
  const live = publicationState(ride) === "live";
  const [release, setRelease] = useState(() =>
    record?.publishAt ? publicationInput(record.publishAt) : "",
  );
  const [special, setSpecial] = useState(!!record?.meetingOverride);
  const [photo, setPhoto] = useState<File | null>(null);
  const [gpx, setGpx] = useState<File | null>(null);
  const [reading, setReading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [weatherMessage, setWeatherMessage] = useState("");
  const [imageError, setImageError] = useState("");
  const [gpxMessage, setGpxMessage] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  function update(changes: Partial<Ride>) {
    setRide((current) => ({ ...current, ...changes }));
    setMessage("");
  }
  function schedule(changes: Partial<Pick<Ride, "date" | "time">>) {
    request.current?.abort();
    setLoading(false);
    const manual =
      !ride.forecast && weatherFields.some(([key]) => ride[key] !== null);
    setWeatherMessage(
      manual ? "Cambió el horario. Revisá los datos de clima ingresados." : "",
    );
    update({ ...changes, ...(ride.forecast ? clearWeather : {}) });
  }
  async function forecast() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setWeatherMessage("");
    try {
      const result = await fetchRideForecast(
        ride.date,
        ride.time,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        update({ ...result, forecast: true });
        setWeatherMessage("Pronóstico cargado. Podés ajustar los valores.");
      }
    } catch {
      if (!controller.signal.aborted)
        setWeatherMessage(
          "No hay pronóstico disponible para esa fecha y hora. Podés cargar los datos a mano.",
        );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }
  function choosePhoto(file?: File) {
    if (
      file &&
      (!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        !file.size ||
        file.size > 5 * 1024 * 1024)
    ) {
      setImageError("Elegí una imagen JPG, PNG o WebP de hasta 5 MB.");
      if (photoInput.current) photoInput.current.value = "";
      return;
    }
    setImageError("");
    setPhoto(file ?? null);
    update({ imageUrl: "", imageKey: null });
    if (!file && photoInput.current) photoInput.current.value = "";
  }
  async function uploadGpx(input: HTMLInputElement) {
    const file = input.files?.[0];
    setGpx(null);
    setGpxMessage("");
    if (!file) return;
    setReading(true);
    try {
      if (
        file.size > 5 * 1024 * 1024 ||
        !file.name.toLowerCase().endsWith(".gpx")
      )
        throw Error("Elegí un GPX de hasta 5 MB.");
      const { distanceKm, elevationGainM } = gpxMetrics(await file.text());
      if (storageEnabled) setGpx(file);
      update({ distanceKm, elevationGainM });
      setGpxMessage("Distancia y desnivel estimados. Podés ajustarlos.");
    } catch (error) {
      setGpxMessage(error instanceof Error ? error.message : "GPX inválido.");
      input.value = "";
    } finally {
      setReading(false);
    }
  }
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!onSave || busy || loading || reading) return;
    const data = rideSchema.safeParse(ride);
    if (
      !data.success ||
      !ride.bike ||
      !ride.difficulty ||
      (special && !ride.meetingOverride.trim())
    ) {
      setMessage(
        "Revisá el lugar, el punto de encuentro, la modalidad, la dificultad y los datos de la salida.",
      );
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const action = submitter?.getAttribute("value");
    if (action === "save") {
      // After a scheduled release, edits join the live feed with the same timestamp.
      void onSave({ ...data.data, published: true }, gpx, photo);
      return;
    }
    const publishAt = action === "schedule" ? publicationTime(release) : null;
    if (
      action === "schedule" &&
      (publishAt === null || publishAt <= Date.now())
    ) {
      setMessage("Elegí una fecha y hora de publicación futuras en Neuquén.");
      return;
    }
    if (publishAt !== null && release > ride.date + "T" + ride.time) {
      setMessage(
        "La publicación debe ser anterior o igual al inicio de la salida.",
      );
      return;
    }
    if (!action) return;
    void onSave(
      { ...data.data, published: action === "publish", publishAt },
      gpx,
      photo,
    );
  }

  return (
    <div className="ride-editor">
      <form onSubmit={submit}>
        <fieldset disabled={busy || reading}>
          <legend>Recorrido</legend>
          <label>
            Lugar o destino
            <input
              required
              maxLength={100}
              placeholder="Ej. Estación de Cinco Saltos"
              value={ride.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </label>
          <div className="ride-fields">
            <label>
              Fecha
              <input
                type="date"
                required
                value={ride.date}
                onChange={(e) => schedule({ date: e.target.value })}
              />
            </label>
            <label>
              Hora de Neuquén
              <input
                type="time"
                required
                value={ride.time}
                onChange={(e) => schedule({ time: e.target.value })}
              />
            </label>
            <label>
              Distancia (km)
              <input
                type="number"
                min={0}
                max={1000}
                step="0.01"
                required
                value={Number.isNaN(ride.distanceKm) ? "" : ride.distanceKm}
                onChange={(e) => update({ distanceKm: e.target.valueAsNumber })}
              />
            </label>
            <label>
              Desnivel positivo (m)
              <input
                type="number"
                min={0}
                max={20000}
                step="1"
                required
                value={
                  Number.isNaN(ride.elevationGainM) ? "" : ride.elevationGainM
                }
                onChange={(e) =>
                  update({ elevationGainM: e.target.valueAsNumber })
                }
              />
            </label>
            <label>
              Modalidad
              <select
                required
                value={ride.bike ?? ""}
                onChange={(e) =>
                  update({ bike: e.target.value as Ride["bike"] })
                }
              >
                <option value="" disabled>
                  Elegí una
                </option>
                <option value="MTB">MTB · Mountain bike</option>
                <option value="GVL">GVL · Gravel</option>
              </select>
            </label>
            <label>
              Dificultad
              <select
                required
                value={ride.difficulty ?? ""}
                onChange={(e) =>
                  update({
                    difficulty:
                      e.target.value === "extreme"
                        ? "extreme"
                        : Number(e.target.value),
                  })
                }
              >
                <option value="" disabled>
                  Elegí un nivel
                </option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} · {difficultyLabel(n)}
                  </option>
                ))}
                <option value="extreme">Extrema</option>
              </select>
            </label>
          </div>
          <label className="ride-check">
            <input
              type="checkbox"
              checked={special}
              onChange={(e) => {
                setSpecial(e.target.checked);
                update({ meetingOverride: "" });
              }}
            />
            Punto de encuentro especial
          </label>
          {special ? (
            <label>
              Nuevo punto de encuentro
              <input
                required
                maxLength={180}
                value={ride.meetingOverride}
                onChange={(e) => update({ meetingOverride: e.target.value })}
              />
            </label>
          ) : (
            <p className="ride-hint">{meetingPoint}</p>
          )}
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Clima y viento</legend>
          <p className="ride-hint">
            Neuquén Capital ·{" "}
            {ride.time ? ride.time.slice(0, 2) + ":00 hs" : "Elegí la hora"} ·{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
          </p>
          <div className="maras-actions">
            <button
              type="button"
              disabled={loading || !ride.date || !ride.time}
              onClick={forecast}
            >
              {loading ? "Consultando…" : "Consultar pronóstico"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                update(clearWeather);
                setWeatherMessage("");
              }}
            >
              Limpiar
            </button>
          </div>
          <div className="ride-fields ride-weather">
            {weatherFields.map(([key, label, min, max]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min={min}
                  max={max}
                  step="any"
                  placeholder="—"
                  disabled={loading}
                  value={ride[key] ?? ""}
                  onChange={(e) => {
                    update({
                      [key]:
                        e.target.value === "" ? null : e.target.valueAsNumber,
                      forecast: false,
                    });
                    setWeatherMessage("");
                  }}
                />
              </label>
            ))}
          </div>
          <div role="status">{weatherMessage}</div>
        </fieldset>
        <fieldset disabled={busy || reading}>
          <legend>Imagen y detalles</legend>
          {(!onSave || storageEnabled) && (
            <>
              <label>
                Imagen de la salida
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    if (e.target.files?.[0]) choosePhoto(e.target.files[0]);
                  }}
                />
              </label>
              <p className="ride-hint">JPG, PNG o WebP de hasta 5 MB.</p>
            </>
          )}
          {imageError && <p role="alert">{imageError}</p>}
          {!photo && !ride.imageKey && (
            <label>
              {onSave && !storageEnabled
                ? "Enlace HTTPS a una imagen pública (opcional)"
                : "O enlace a una imagen pública"}
              <input
                type="url"
                pattern="https://.+"
                placeholder="https://…"
                maxLength={2048}
                value={ride.imageUrl}
                onChange={(e) => update({ imageUrl: e.target.value })}
              />
            </label>
          )}
          {(photo || ride.imageKey || ride.imageUrl) && (
            <button type="button" onClick={() => choosePhoto()}>
              Quitar imagen
            </button>
          )}
          <label>
            Descripción opcional
            <textarea
              maxLength={2000}
              rows={3}
              value={ride.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </label>
          <label>
            {storageEnabled
              ? "GPX opcional · privado"
              : "Calcular distancia y desnivel desde un GPX"}
            <input
              type="file"
              accept=".gpx"
              onChange={(e) => void uploadGpx(e.target)}
            />
          </label>
          {!storageEnabled && (
            <p className="ride-hint">
              El archivo se procesa en tu dispositivo. Solo se usan la distancia
              y el desnivel.
            </p>
          )}
          <div role="status">{gpxMessage}</div>
          {onSave && (
            <>
              {!live && (
                <label>
                  Publicación en Salidas grupos · hora de Neuquén
                  <input
                    type="datetime-local"
                    value={release}
                    onChange={(e) => {
                      setRelease(e.target.value);
                      setMessage("");
                    }}
                  />
                </label>
              )}
              <p className="ride-hint">
                {live
                  ? "Los cambios se verán en el calendario público."
                  : "Elegí cuándo mostrar la salida y tocá Programar. Guardar borrador la deja sin publicar y cancela cualquier programación."}
              </p>
              <div className="maras-actions">
                {!live && (
                  <>
                    <button type="submit" value="draft" disabled={loading}>
                      Guardar borrador
                    </button>
                    <button
                      type="submit"
                      value="schedule"
                      disabled={loading || !release}
                    >
                      {ride.publishAt !== null
                        ? "Guardar programación"
                        : "Programar"}
                    </button>
                  </>
                )}
                <button
                  type="submit"
                  value={live ? "save" : "publish"}
                  className="ride-publish"
                  disabled={loading}
                >
                  {live ? "Guardar cambios" : "Publicar ahora"}
                </button>
              </div>
              <div role="alert">{message}</div>
            </>
          )}
        </fieldset>
      </form>
      <aside>
        <h2>Vista previa</h2>
        <RideCard
          ride={ride}
          id={record?.id}
          photo={photo}
          preview
          missingPoint={special && !ride.meetingOverride.trim()}
        />
      </aside>
    </div>
  );
}
