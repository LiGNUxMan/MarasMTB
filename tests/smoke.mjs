import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd(), false);
const { firebaseConfigured } = await import("../src/lib/firebase.ts");
const pages = ["horarios", "presion", "viento", "hidratacion"];
const saved = new Map();
const localStorage = {
  getItem: (key) => saved.get(key) ?? null,
  setItem: (key, v) => saved.set(key, v),
  removeItem: (key) => saved.delete(key),
};
const originalFetch = globalThis.fetch;
function context(canvas) {
  const gradient = { addColorStop() {} };
  return new Proxy(
    {
      canvas,
      measureText: (t) => ({ width: String(t).length * 6 }),
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      getImageData: () => ({ data: [] }),
      isPointInPath: () => false,
    },
    {
      get(o, k) {
        return k in o ? o[k] : () => {};
      },
      set(o, k, v) {
        o[k] = v;
        return true;
      },
    },
  );
}
for (const id of pages) {
  const html = readFileSync("out/" + id + "/index.html", "utf8");
  const { window } = new JSDOM(html, {
    url: "https://marasmtb.test/" + id + "/",
  });
  for (const name of [
    "window",
    "document",
    "navigator",
    "location",
    "Image",
    "Event",
    "AbortController",
    "getComputedStyle",
    "HTMLElement",
  ]) {
    Object.defineProperty(globalThis, name, {
      value: name === "window" ? window : window[name],
      configurable: true,
      writable: true,
    });
  }
  Object.defineProperty(globalThis, "localStorage", {
    value: localStorage,
    configurable: true,
    writable: true,
  });
  window.HTMLCanvasElement.prototype.getContext = function () {
    return context(this);
  };
  window.HTMLCanvasElement.prototype.getBoundingClientRect = function () {
    return { width: 800, height: 500, left: 0, top: 0 };
  };
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    return { width: 800, height: 500, left: 0, top: 0 };
  };
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      current: {
        temperature_2m: 0,
        surface_pressure: 1021.2,
        wind_speed_10m: 10,
        wind_direction_10m: 0,
      },
    }),
  });
  const { mount } = await import("../src/features/" + id + "/runtime.js");
  const dispose = mount();
  await new Promise((r) => setTimeout(r, 30));
  const el = (selector) => window.document.querySelector(selector);
  if (id === "horarios") {
    const input = el("#dateInput");
    input.value = "2028-02-29";
    input.dispatchEvent(new window.Event("change"));
    assert.match(el("#roDayBadge").textContent, /366/);
    assert.match(el("#roDateText").textContent, /Martes/);
  } else if (id === "presion") {
    assert.ok(Number(el("#front-psi").textContent) > 0);
    const rider = el("#rider-weight-input");
    rider.value = "94";
    rider.dispatchEvent(new window.Event("input"));
    assert.equal(
      JSON.parse(saved.get("marasmtb.profile.v1")).riderWeightKg,
      94,
    );
  } else if (id === "viento") {
    assert.equal(el("#riderInput").value, "94");
    assert.equal(Number(el("#tempInput").value), 0);
    assert.ok(Number(el("#rhoInput").value) > 1.25);
  } else {
    assert.ok(el("#fluidTotal").textContent.trim());
  }
  dispose();
  window.close();
  console.log("OK", id);
}
globalThis.fetch = originalFetch;
for (const page of ["", "salidas/", "admin/"]) {
  const html = readFileSync("out/" + page + "index.html", "utf8");
  assert.match(html, /<h1/);
  if (page === "admin/") {
    assert.match(
      html,
      firebaseConfigured()
        ? /Comprobando sesión/
        : /Administración deshabilitada/,
    );
    assert.doesNotMatch(html, /Vista local sin Firebase/);
  }
}
console.log(
  "OK home, salidas, admin",
  firebaseConfigured() ? "con Firebase" : "sin configuración",
);
