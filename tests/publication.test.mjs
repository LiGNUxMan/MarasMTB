import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import ts from "typescript";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { blankRide } from "../src/features/salidas/model.ts";

// Run the actual React screens and service against a small in-memory Firestore double.
const doubles = {
  "@/lib/weather.mjs": "export async function fetchRideForecast() {}",
  "@/lib/firebase": `
    export const storageEnabled = false;
    export const firebaseConfigured = () => true;
    export const firebaseServices = () => ({auth:{},db:{},storage:null});
  `,
  "firebase/auth": `
    export function onAuthStateChanged(_, notify) {
      notify({getIdTokenResult: async () => ({ claims: { admin:true } })});
      return () => {};
    }
    export function signInWithEmailAndPassword() {}
    export function signOut() {}
  `,
  "firebase/storage": `
    export function ref(){ throw Error("Unexpected storage access") }
    export function uploadBytes(){}
    export function deleteObject(){}
    export function getBlob(){}
  `,
  "firebase/firestore": `
    export const state = { writes: [] };
    export const collection = (_,path) => path;
    export const doc = (_,path,id) => id;
    export const where = (...args) => args;
    export const query = (path,filter) => ({path,filter});
    const snapshot = () => ({docs: [{id:'test',data:()=>state.data}]});
    export async function getDocs() { return snapshot(); }
    export function onSnapshot(query,notify) {
      state.query = query;
      state.refresh = () => notify(state.data.published ? snapshot() : {docs:[]});
      state.refresh();
      return () => {state.refresh=null};
    }
    export async function updateDoc(id,patch) {
      state.writes.push({id,patch});
      if (state.denied) throw {code:"permission-denied"};
      state.data={...state.data,...patch};
      state.refresh?.();
    }
    export async function setDoc(id,data) {
      state.data=data;
      state.refresh?.();
    }
    export function deleteDoc() {}
  `,
};

test("Publicar y retirar un borrador actualiza el calendario y respeta los permisos", async (t) => {
  const hooks = registerHooks({
    resolve(name, ctx, next) {
      if (Object.hasOwn(doubles, name))
        return { url: "mock:" + name, shortCircuit: true };
      if (name.endsWith(".css")) return { url: "mock:css", shortCircuit: true };
      if (name.startsWith(".") && /\.tsx?$/.test(ctx.parentURL)) {
        for (const ext of [".tsx", ".ts"]) {
          const url = new URL(name + ext, ctx.parentURL);
          if (existsSync(url)) return { url: url.href, shortCircuit: true };
        }
      }
      return next(name, ctx);
    },
    load(url, ctx, next) {
      if (url.startsWith("mock:"))
        return {
          format: "module",
          source: doubles[url.slice(5)] ?? "",
          shortCircuit: true,
        };
      if (!url.endsWith(".tsx")) return next(url, ctx);
      const { outputText } = ts.transpileModule(
        readFileSync(new URL(url), "utf8"),
        {
          compilerOptions: {
            jsx: ts.JsxEmit.ReactJSX,
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.ESNext,
          },
        },
      );
      return { format: "module", source: outputText, shortCircuit: true };
    },
  });
  const { window } = new JSDOM("<main></main>");
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
    requestAnimationFrame: (callback) => callback(),
  });
  t.after(() => {
    hooks.deregister();
    window.close();
  });
  const { createRoot } = await import("react-dom/client");
  const { default: Admin } = await import("../src/features/salidas/Admin.tsx");
  const { default: RideList } =
    await import("../src/features/salidas/RideList.tsx");
  const { state } = await import("firebase/firestore");
  state.data = { ...blankRide(), name: "Recorrido de prueba", distanceKm: 42 };
  const root = createRoot(document.querySelector("main"));
  t.after(() => act(() => root.unmount()));
  await act(async () =>
    root.render([
      createElement(Admin, { key: 1 }),
      createElement(RideList, { key: 2 }),
    ]),
  );
  const calendar = () => document.querySelector(".ride-list").textContent;
  async function click(label) {
    const button = [...document.querySelectorAll("button")].find(
      (b) => b.textContent === label,
    );
    assert.ok(button && !button.disabled, label);
    await act(async () => button.click());
  }
  assert.deepEqual(state.query, {
    path: "rides",
    filter: ["published", "==", true],
  });
  assert.equal(calendar(), "");
  state.denied = true;
  await click("Publicar");
  assert.match(document.querySelector(".ride-feedback").textContent, /rechazó/);
  assert.equal(calendar(), "");
  state.denied = false;
  await click("Publicar");
  assert.deepEqual(state.writes.at(-1), {
    id: "test",
    patch: { published: true },
  });
  assert.match(calendar(), /Recorrido de prueba/);
  await click("Volver a borrador");
  assert.equal(calendar(), "");
  await click("Editar");
  await click("Guardar borrador");
  assert.equal(state.data.published, false);
  await click("Editar");
  await click("Guardar y publicar");
  assert.equal(state.data.published, true);
  assert.equal(state.data.distanceKm, 42);
  assert.match(calendar(), /Recorrido de prueba/);
});
