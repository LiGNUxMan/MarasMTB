// Run only against a disposable, local demo project with firestore.rules loaded.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { setTimeout as wait } from "node:timers/promises";
import { initializeApp, deleteApp } from "firebase/app";
import * as lite from "firebase/firestore/lite";
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  getFirestore,
  connectFirestoreEmulator,
  setDoc,
  updateDoc,
  setLogLevel,
} from "firebase/firestore";
import { blankRide } from "../src/features/salidas/model.ts";

const apps = [];
function client(name, admin) {
  const app = initializeApp({ projectId: "demo-maras" }, name);
  apps.push(app);
  const db = getFirestore(app);
  lite.connectFirestoreEmulator(lite.getFirestore(app), "127.0.0.1", 18086);
  connectFirestoreEmulator(
    db,
    "127.0.0.1",
    18086,
    admin === undefined ? {} : { mockUserToken: { sub: name, admin } },
  );
  return db;
}
setLogLevel("silent");
const admin = client("admin", true),
  visitor = client("visitor"),
  member = client("member", false);
let current = admin;
globalThis.testFirebase = () => ({ db: current, storage: null });
const hooks = registerHooks({
  resolve(name, ctx, next) {
    if (name === "@/lib/firebase")
      return {
        url: "data:text/javascript,export const firebaseServices=globalThis.testFirebase",
        shortCircuit: true,
      };
    return next(name === "./model" ? "./model.ts" : name, ctx);
  },
});
const {
  saveRide,
  setRidePublished,
  watchPublishedRides,
  removeRide,
  listAdminRides,
} = await import("../src/features/salidas/service.ts");
const denied = async (promise) =>
  assert.rejects(promise, { code: "permission-denied" });
const sample = { ...blankRide(), name: "Solo emulador" };
let stop;
try {
  const id = await saveRide(null, sample, null, null, null);
  const ride = (db) => doc(db, "rides", id);
  const release = (db) => doc(db, "rideReleases", id);
  for (const db of [visitor, member]) {
    await denied(getDocFromServer(ride(db)));
    await denied(getDocsFromServer(collection(db, "rides")));
    await denied(updateDoc(ride(db), { published: true }));
    await denied(setDoc(release(db), { publishAt: new Date() }));
  }
  current = visitor;
  let visible = [],
    failed = false;
  stop = watchPublishedRides(
    (rows) => {
      visible = rows.filter((row) => row.id === id);
    },
    () => {
      failed = true;
    },
  );
  current = admin;
  const until = async (predicate) => {
    for (let i = 0; i < 100 && !predicate(); i++) await wait(75);
    assert.ok(!failed && predicate(), "Unexpected calendar state");
  };
  const schedule = (publishAt) =>
    saveRide(id, { ...sample, publishAt }, null, null, null);
  await schedule(Date.now() + 60000);
  const reminder = (await getDocFromServer(release(visitor))).data();
  assert.deepEqual(Object.keys(reminder), ["publishAt"]);
  await denied(setDoc(release(admin), { ...reminder, name: "private" }));
  for (const db of [visitor, member]) await denied(getDocFromServer(ride(db)));
  assert.equal(visible.length, 0);
  await setRidePublished(id, true);
  await until(() => visible.length === 1);
  assert.ok(visible[0].publishAt < reminder.publishAt.toMillis());
  assert.equal((await getDocFromServer(release(visitor))).exists(), false);
  await setRidePublished(id, false);
  await until(() => !visible.length);
  await denied(getDocFromServer(ride(visitor)));
  await schedule(Date.now() + 60000);
  const due = Date.now() + 1800;
  await schedule(due);
  await denied(getDocFromServer(ride(visitor)));
  assert.equal(visible.length, 0);
  await wait(Math.max(0, due - Date.now() + 150));
  assert.equal(
    (await getDocFromServer(ride(client("fresh")))).data().publishAt.toMillis(),
    due,
  );
  await until(() => visible.length === 1);
  assert.ok(Date.now() >= due);
  assert.equal(visible[0].publishAt, due);
  const record = (await listAdminRides()).find((row) => row.id === id);
  await removeRide(record);
  await until(() => !visible.length);
  assert.equal((await getDocFromServer(release(visitor))).exists(), false);
  console.log(
    "OK · borrador privado, roles, publicación inmediata, retiro, reprogramación, reloj de Firestore y eliminación",
  );
} finally {
  stop?.();
  hooks.deregister();
  await Promise.all(apps.map(deleteApp));
}
