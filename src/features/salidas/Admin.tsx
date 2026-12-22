"use client";
import { useEffect, useState, useRef } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { firebaseConfigured, firebaseServices } from "@/lib/firebase";
import { blankRide, type Ride, type RideRecord } from "./model";
import { listRides, saveRide, removeRide, downloadPrivateGpx } from "./service";
import { gpxMetrics } from "./gpx";
export default function Admin() {
  const [auth, setAuth] = useState<
    "loading" | "anonymous" | "admin" | "denied"
  >("loading");
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  const [rides, setRides] = useState<RideRecord[]>([]),
    [ride, setRide] = useState<Ride>({ ...blankRide }),
    [id, setId] = useState<string | null>(null);
  const [gpx, setGpx] = useState<File | null>(null),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const configured = firebaseConfigured();
  async function load() {
    try {
      setRides(await listRides(true));
    } catch {
      setStatus(
        "No se pudieron consultar los registros. Revisá permisos y conexión.",
      );
    }
  }
  useEffect(() => {
    if (!configured) return;
    let active = true;
    const unsub = onAuthStateChanged(firebaseServices().auth, async (user) => {
      if (!user) {
        if (active) {
          setAuth("anonymous");
          setRides([]);
        }
        return;
      }
      try {
        const token = await user.getIdTokenResult(true);
        if (!active) return;
        if (token.claims.admin === true) {
          setAuth("admin");
          void load();
        } else {
          setAuth("denied");
          setRides([]);
        }
      } catch {
        if (active) setAuth("denied");
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, [configured]);
  function reset() {
    setId(null);
    setRide({ ...blankRide });
    setGpx(null);
    if (file.current) file.current.value = "";
  }
  function edit(r: RideRecord) {
    const { id, ...values } = r;
    setId(id);
    setRide(values);
    setGpx(null);
    if (file.current) file.current.value = "";
  }
  function field<K extends keyof Ride>(key: K, value: Ride[K]) {
    setRide((p) => ({ ...p, [key]: value }));
  }
  async function upload(f?: File) {
    if (!f) return;
    try {
      if (f.size > 5 * 1024 * 1024 || !f.name.toLowerCase().endsWith(".gpx"))
        throw Error("Elegí un archivo GPX de hasta 5 MB");
      const metrics = gpxMetrics(await f.text());
      setGpx(f);
      setRide((p) => ({
        ...p,
        distanceKm: metrics.distanceKm,
        elevationGainM: metrics.elevationGainM,
      }));
      setStatus(
        "GPX listo. Las estimaciones de distancia y desnivel son editables; el archivo se guarda al confirmar.",
      );
    } catch (e) {
      setGpx(null);
      setStatus(e instanceof Error ? e.message : "Archivo inválido");
      if (file.current) file.current.value = "";
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      await saveRide(id, ride, gpx);
      setStatus(ride.published ? "Salida publicada." : "Borrador guardado.");
      reset();
      await load();
    } catch {
      setStatus("No se pudo guardar. Revisá los datos, permisos y conexión.");
    } finally {
      setBusy(false);
    }
  }
  if (!configured)
    return (
      <p>
        Administración deshabilitada: falta configurar Firebase Authentication,
        Firestore y Storage. No existe una contraseña de acceso local.
      </p>
    );
  if (auth === "loading") return <p>Comprobando sesión…</p>;
  if (auth === "denied")
    return (
      <>
        <p>No tenés permisos de administrador.</p>
        <button onClick={() => void signOut(firebaseServices().auth)}>
          Salir
        </button>
      </>
    );
  if (auth === "anonymous")
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setStatus("");
          setBusy(true);
          try {
            await signInWithEmailAndPassword(
              firebaseServices().auth,
              email,
              password,
            );
            setPassword("");
          } catch {
            setStatus("No se pudo iniciar sesión.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Correo del administrador
          <input
            type="email"
            value={email}
            autoComplete="username"
            required
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            required
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button disabled={busy}>Ingresar</button>
        <p role="status">{status}</p>
      </form>
    );
  return (
    <>
      <div className="maras-actions">
        <button onClick={() => void signOut(firebaseServices().auth)}>
          Cerrar sesión
        </button>
        <button onClick={reset}>Nueva salida</button>
      </div>
      <h2>{id ? "Editar salida" : "Crear salida"}</h2>
      <form onSubmit={submit}>
        <label>
          Nombre
          <input
            required
            maxLength={100}
            value={ride.name}
            onChange={(e) => field("name", e.target.value)}
          />
        </label>
        <div className="maras-fields">
          <label>
            Fecha
            <input
              type="date"
              required
              value={ride.date}
              onChange={(e) => field("date", e.target.value)}
            />
          </label>
          <label>
            Hora local
            <input
              type="time"
              required
              value={ride.time}
              onChange={(e) => field("time", e.target.value)}
            />
          </label>
          <label>
            Distancia (km)
            <input
              type="number"
              min={0}
              max={1000}
              step=".01"
              required
              value={ride.distanceKm}
              onChange={(e) => field("distanceKm", e.target.valueAsNumber)}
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
              value={ride.elevationGainM}
              onChange={(e) => field("elevationGainM", e.target.valueAsNumber)}
            />
          </label>
        </div>
        <label>
          Descripción pública
          <textarea
            maxLength={2000}
            rows={3}
            value={ride.description}
            onChange={(e) => field("description", e.target.value)}
          />
        </label>
        <label>
          GPX original (opcional, privado para el administrador)
          <input
            ref={file}
            type="file"
            accept=".gpx"
            onChange={(e) => void upload(e.target.files?.[0])}
          />
        </label>
        <label>
          Publicar al guardar
          <input
            type="checkbox"
            checked={ride.published}
            onChange={(e) => field("published", e.target.checked)}
          />
        </label>
        <button disabled={busy}>
          {ride.published ? "Guardar y publicar" : "Guardar como borrador"}
        </button>
      </form>
      <p role="status">{status}</p>
      <h2>Salidas existentes</h2>
      {rides.map((r) => (
        <article key={r.id}>
          <strong>{r.name}</strong> · {r.date} ·{" "}
          {r.published ? "Publicada" : "Borrador"}
          <div className="maras-actions">
            <button disabled={busy} onClick={() => edit(r)}>
              Editar / publicar
            </button>
            <button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const blob = await downloadPrivateGpx(r.id);
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = r.id + ".gpx";
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                } catch {
                  setStatus(
                    "No hay GPX disponible o no pudo descargarse. Revisá permisos y configuración de Storage.",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              Descargar GPX privado
            </button>
            <button
              disabled={busy}
              onClick={async () => {
                if (!confirm("¿Eliminar esta salida y su GPX privado?")) return;
                setBusy(true);
                try {
                  await removeRide(r.id);
                  if (id === r.id) reset();
                  await load();
                  setStatus("Salida eliminada.");
                } catch {
                  setStatus("No se pudo eliminar.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Eliminar
            </button>
          </div>
        </article>
      ))}
    </>
  );
}
