import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  writeBatch,
  Timestamp,
  serverTimestamp,
  type DocumentSnapshot,
  type QuerySnapshot,
  query,
  where,
} from "firebase/firestore";
import * as lite from "firebase/firestore/lite";
import { ref, uploadBytes, deleteObject, getBlob } from "firebase/storage";
import { firebaseServices } from "@/lib/firebase";
import { rideSchema, type Ride, type RideRecord } from "./model";
function parseRide(d: DocumentSnapshot | lite.DocumentSnapshot): RideRecord[] {
  const raw = d.data();
  if (!raw) return [];
  const data = rideSchema.safeParse({
    ...raw,
    publishAt:
      raw.publishAt instanceof Timestamp ||
      raw.publishAt instanceof lite.Timestamp
        ? Math.floor(raw.publishAt.toMillis())
        : raw.publishAt,
  });
  return data.success ? [{ id: d.id, ...data.data }] : [];
}
function byDate(a: RideRecord, b: RideRecord) {
  return (a.date + a.time).localeCompare(b.date + b.time);
}
function parseRides(snapshot: QuerySnapshot): RideRecord[] {
  return snapshot.docs.flatMap(parseRide).sort(byDate);
}
export async function listAdminRides() {
  return parseRides(await getDocs(collection(firebaseServices().db, "rides")));
}

export function watchPublishedRides(
  onChange: (rides: RideRecord[]) => void,
  onError: () => void,
) {
  const { db } = firebaseServices();
  const rides = collection(db, "rides");
  let immediate: RideRecord[] = [];
  const scheduled = new Map<string, RideRecord>();
  const releases = new Map<string, () => void>();
  function emit() {
    const all = new Map(scheduled);
    for (const ride of immediate) all.set(ride.id, ride);
    onChange([...all.values()].sort(byDate));
  }
  const stopImmediate = onSnapshot(
    query(rides, where("published", "==", true)),
    (snapshot) => {
      immediate = parseRides(snapshot);
      emit();
    },
    onError,
  );
  // Public reminders contain only a random ID and a time. Firestore checks
  // request.time again when we actually request each ride.
  const stopReleases = onSnapshot(
    collection(db, "rideReleases"),
    (snapshot) => {
      for (const { doc: entry, type } of snapshot.docChanges()) {
        const id = entry.id;
        releases.get(id)?.();
        releases.delete(id);
        scheduled.delete(id);
        const at = entry.data().publishAt;
        if (type === "removed" || !(at instanceof Timestamp)) continue;
        const due = at.toMillis();
        let timer: ReturnType<typeof setTimeout>;
        let cancelled = false;
        async function start() {
          if (cancelled) return;
          const delay = due - Date.now();
          if (delay > 0) {
            timer = setTimeout(start, Math.min(delay, 2_000_000_000));
            return;
          }
          try {
            // A new request gets a fresh request.time even on a long-lived page.
            const snapshot = await lite.getDoc(
              lite.doc(lite.getFirestore(db.app), "rides", id),
            );
            if (cancelled) return;
            const [ride] = parseRide(snapshot);
            if (ride && !ride.published && ride.publishAt === due)
              scheduled.set(id, ride);
            else scheduled.delete(id);
            emit();
          } catch (error) {
            if (cancelled) return;
            scheduled.delete(id);
            emit();
            // A fast device clock can reach the deadline before the server.
            if ((error as { code?: string }).code !== "permission-denied")
              onError();
            timer = setTimeout(start, 15000);
          }
        }
        releases.set(id, () => {
          cancelled = true;
          clearTimeout(timer);
        });
        void start();
      }
      emit();
    },
    onError,
  );
  return () => {
    stopImmediate();
    stopReleases();
    for (const cancel of releases.values()) cancel();
  };
}

export async function setRidePublished(id: string, published: boolean) {
  const { db } = firebaseServices();
  const batch = writeBatch(db);
  batch.update(doc(db, "rides", id), {
    published,
    publishAt: published ? serverTimestamp() : null,
  });
  batch.delete(doc(db, "rideReleases", id));
  await batch.commit();
}
export async function saveRide(
  id: string | null,
  ride: Ride,
  gpx: File | null,
  photo: File | null,
  previousImageKey: string | null,
) {
  const { db, storage } = firebaseServices();
  const data = rideSchema.parse(ride);
  if (!storage && (photo || gpx || previousImageKey || data.imageKey)) {
    throw Error("Esta salida requiere almacenamiento de archivos.");
  }
  const record = id ? doc(db, "rides", id) : doc(collection(db, "rides"));
  // GPX stays private; never return a tokenized download URL to visitors.
  if (storage && gpx) {
    if (gpx.size > 5 * 1024 * 1024 || !gpx.name.toLowerCase().endsWith(".gpx"))
      throw Error("GPX no válido (máximo 5 MB).");
    await uploadBytes(ref(storage, "rides/" + record.id + "/route.gpx"), gpx, {
      contentType: "application/gpx+xml",
    });
  }
  if (storage && photo) {
    data.imageKey = crypto.randomUUID();
    data.imageUrl = "";
    await uploadBytes(
      ref(storage, imagePath(record.id, data.imageKey)),
      photo,
      {
        contentType: photo.type,
        cacheControl: "private, no-store",
      },
    );
  }
  try {
    const batch = writeBatch(db);
    const release = doc(db, "rideReleases", record.id);
    const at =
      data.publishAt === null ? null : Timestamp.fromMillis(data.publishAt);
    batch.set(record, {
      ...data,
      publishAt: at ?? (data.published ? serverTimestamp() : null),
    });
    if (!data.published && at) batch.set(release, { publishAt: at });
    else batch.delete(release);
    await batch.commit();
  } catch (error) {
    if (photo && data.imageKey) await discardImage(record.id, data.imageKey);
    throw error;
  }
  if (previousImageKey && previousImageKey !== data.imageKey)
    await discardImage(record.id, previousImageKey);
  return record.id;
}
function imagePath(id: string, key: string) {
  return "rides/" + id + "/photos/" + key;
}
export async function readPhoto(id: string, key: string) {
  const { storage } = firebaseServices();
  if (!storage) throw Error("Almacenamiento de archivos deshabilitado.");
  return getBlob(ref(storage, imagePath(id, key)), 5 * 1024 * 1024);
}
async function discardImage(id: string, key: string) {
  // A failed cleanup must not turn a successful publish into a duplicate on retry.
  const { storage } = firebaseServices();
  if (!storage) return;
  await deleteObject(ref(storage, imagePath(id, key))).catch((error) => {
    if (error.code !== "storage/object-not-found")
      console.warn("No se pudo eliminar la imagen anterior.");
  });
}
export async function removeRide({ id, imageKey }: RideRecord) {
  const { db, storage } = firebaseServices();
  if (!storage && imageKey)
    throw Error("Esta salida tiene una foto en Storage.");
  if (storage)
    await deleteObject(ref(storage, "rides/" + id + "/route.gpx")).catch(
      (error) => {
        if (error.code !== "storage/object-not-found") throw error;
      },
    );
  const batch = writeBatch(db);
  batch.delete(doc(db, "rides", id));
  batch.delete(doc(db, "rideReleases", id));
  await batch.commit();
  if (imageKey) await discardImage(id, imageKey);
}

export async function downloadPrivateGpx(id: string) {
  const { storage } = firebaseServices();
  if (!storage) throw Error("Almacenamiento de archivos deshabilitado.");
  return getBlob(ref(storage, "rides/" + id + "/route.gpx"), 5 * 1024 * 1024);
}
