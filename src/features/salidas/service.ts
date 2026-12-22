import {
  collection,
  doc,
  getDocs,
  query,
  where,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { ref, uploadBytes, deleteObject, getBlob } from "firebase/storage";
import { firebaseServices } from "@/lib/firebase";
import { rideSchema, type Ride, type RideRecord } from "./model";
export async function listRides(admin = false): Promise<RideRecord[]> {
  const { db } = firebaseServices(),
    rides = collection(db, "rides");
  const snapshot = await getDocs(
    admin ? rides : query(rides, where("published", "==", true)),
  );
  return snapshot.docs
    .flatMap((d) => {
      const data = rideSchema.safeParse(d.data());
      return data.success ? [{ id: d.id, ...data.data }] : [];
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
export async function saveRide(
  id: string | null,
  ride: Ride,
  gpx: File | null,
) {
  const { db, storage } = firebaseServices();
  const data = rideSchema.parse(ride);
  const record = id ? doc(db, "rides", id) : doc(collection(db, "rides"));
  // GPX stays private; never return a tokenized download URL to visitors.
  if (gpx) {
    if (gpx.size > 5 * 1024 * 1024 || !gpx.name.toLowerCase().endsWith(".gpx"))
      throw Error("GPX no válido (máximo 5 MB).");
    await uploadBytes(ref(storage, "rides/" + record.id + "/route.gpx"), gpx, {
      contentType: "application/gpx+xml",
    });
  }
  await setDoc(record, data);
  return record.id;
}
export async function removeRide(id: string) {
  const { db, storage } = firebaseServices();
  await deleteObject(ref(storage, "rides/" + id + "/route.gpx")).catch(
    (error) => {
      if (error.code !== "storage/object-not-found") throw error;
    },
  );
  await deleteDoc(doc(db, "rides", id));
}

export async function downloadPrivateGpx(id: string) {
  const { storage } = firebaseServices();
  return getBlob(ref(storage, "rides/" + id + "/route.gpx"), 5 * 1024 * 1024);
}
