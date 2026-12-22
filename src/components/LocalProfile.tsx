"use client";
import { useRef, useState } from "react";
import {
  defaultProfile,
  readProfile,
  saveProfile,
  parseProfile,
  activeBike,
} from "@/lib/profile.mjs";
type Profile = ReturnType<typeof parseProfile>;
export function LocalProfile() {
  const dialog = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile>(() =>
    parseProfile(JSON.stringify(defaultProfile())),
  );
  const [message, setMessage] = useState("");
  const bike = activeBike(profile)!;
  function open() {
    setProfile(readProfile());
    setMessage("");
    dialog.current?.showModal();
  }
  function patchBike(patch: Partial<typeof bike>) {
    setProfile((p) => ({
      ...p,
      bikes: p.bikes.map((b) =>
        b.id === p.activeBikeId ? { ...b, ...patch } : b,
      ),
    }));
  }
  function add() {
    const id = crypto.randomUUID();
    setProfile((p) => ({
      ...p,
      activeBikeId: id,
      bikes: [
        ...p.bikes,
        { id, name: "Nueva bicicleta", type: "mtb", weightKg: 12.5 },
      ],
    }));
  }
  function remove() {
    setProfile((p) => {
      const bikes = p.bikes.filter((b) => b.id !== p.activeBikeId);
      return { ...p, bikes, activeBikeId: bikes[0].id };
    });
  }
  function download() {
    try {
      const validated = parseProfile(JSON.stringify(profile));
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(validated, null, 2)], {
          type: "application/json",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "marasmtb-perfil.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setMessage("Revisá los datos antes de exportarlos.");
    }
  }
  async function readFile(f?: File) {
    if (!f) return;
    try {
      if (f.size > 100_000) throw Error();
      setProfile(parseProfile(await f.text()));
      setMessage("Perfil importado. Revisá los datos y guardá los cambios.");
    } catch {
      setMessage("El archivo no corresponde a un perfil válido de MarasMTB.");
    } finally {
      if (file.current) file.current.value = "";
    }
  }
  return (
    <>
      <nav className="maras-local-menu" aria-label="Herramientas comunes">
        <a href="/">Inicio</a>
        <a href="/salidas/">Salidas</a>
        <button type="button" onClick={open}>
          ⚙ Mi perfil y bicicletas
        </button>
      </nav>
      <dialog ref={dialog} className="maras-settings">
        <h2>Mi perfil y bicicletas</h2>
        <p>
          Los datos se guardan en este navegador. No necesitás registrarte: al
          volver, las herramientas recuerdan tu peso y tu bicicleta elegida. Si
          usás otro dispositivo, exportá e importá tu perfil.
        </p>
        <label>
          Peso del ciclista (kg)
          <input
            type="number"
            min={45}
            max={140}
            step=".1"
            value={profile.riderWeightKg}
            onChange={(e) =>
              setProfile((p) => ({
                ...p,
                riderWeightKg: e.target.valueAsNumber,
              }))
            }
          />
        </label>
        <label>
          Bicicleta activa
          <select
            value={profile.activeBikeId}
            onChange={(e) =>
              setProfile((p) => ({ ...p, activeBikeId: e.target.value }))
            }
          >
            {profile.bikes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <div className="maras-fields">
          <label>
            Nombre
            <input
              maxLength={80}
              value={bike.name}
              onChange={(e) => patchBike({ name: e.target.value })}
            />
          </label>
          <label>
            Modalidad
            <select
              value={bike.type}
              onChange={(e) =>
                patchBike({
                  type: e.target.value as typeof bike.type,
                  pressure: undefined,
                })
              }
            >
              <option value="mtb">MTB</option>
              <option value="gravel">Gravel</option>
              <option value="road">Ruta</option>
            </select>
          </label>
          <label>
            Peso de la bicicleta (kg)
            <input
              type="number"
              min={6.5}
              max={22}
              step=".1"
              value={bike.weightKg}
              onChange={(e) => patchBike({ weightKg: e.target.valueAsNumber })}
            />
          </label>
        </div>
        <div className="maras-actions">
          <button onClick={add} disabled={profile.bikes.length >= 30}>
            Añadir bicicleta
          </button>
          <button onClick={remove} disabled={profile.bikes.length < 2}>
            Quitar bicicleta
          </button>
        </div>
        <div className="maras-actions">
          <button onClick={download}>Exportar perfil</button>
          <button onClick={() => file.current?.click()}>Importar perfil</button>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => void readFile(e.target.files?.[0])}
          />
        </div>
        <p role="status">{message}</p>
        <div className="maras-actions">
          <button
            onClick={() => {
              try {
                saveProfile(profile);
                dialog.current?.close();
                location.reload();
              } catch {
                setMessage(
                  "Comprobá los datos y que el navegador permita guardar preferencias.",
                );
              }
            }}
          >
            Guardar y aplicar
          </button>
          <button onClick={() => dialog.current?.close()}>
            Cerrar sin guardar
          </button>
        </div>
      </dialog>
    </>
  );
}
