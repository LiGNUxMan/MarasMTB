import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  updateDoc,
  type QuerySnapshot,
  query,
  where,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { ref, uploadBytes, deleteObject, getBlob } from "firebase/storage";
import { firebaseServices } from "@/lib/firebase";
import { rideSchema, type Ride, type RideRecord } from "./model";
function parseRides(snapshot: QuerySnapshot): RideRecord[] {
  return snapshot.docs
    .flatMap((d) => {
      const data = rideSchema.safeParse(d.data());
      return data.success ? [{ id: d.id, ...data.data }] : [];
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
export async function listAdminRides() {
  return parseRides(await getDocs(collection(firebaseServices().db, "rides")));
}

export function watchPublishedRides(
  onChange: (rides: RideRecord[]) => void,
  onError: () => void,
) {
  const rides = collection(firebaseServices().db, "rides");
  return onSnapshot(
    query(rides, where("published", "==", true)),
    (snapshot) => onChange(parseRides(snapshot)),
    onError,
  );
}

export async function setRidePublished(id: string, published: boolean) {
  await updateDoc(doc(firebaseServices().db, "rides", id), { published });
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
    await setDoc(record, data);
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
  await deleteDoc(doc(db, "rides", id));
  if (imageKey) await discardImage(id, imageKey);
}

export async function downloadPrivateGpx(id: string) {
  const { storage } = firebaseServices();
  if (!storage) throw Error("Almacenamiento de archivos deshabilitado.");
  return getBlob(ref(storage, "rides/" + id + "/route.gpx"), 5 * 1024 * 1024);
}
