import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "@react-native-firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  where,
  writeBatch,
} from "@react-native-firebase/firestore";
import {
  getDownloadURL,
  getStorage,
  putFile,
  ref,
} from "@react-native-firebase/storage";

import { fail, type Result } from "@/domain";

type Row = { id: string; data: Record<string, unknown> };

export function firebaseAuth() {
  return getAuth();
}

export async function uploadImage(
  path: string,
  localUri: string,
): Promise<string> {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("auth/no-current-user");
  const storageRef = ref(getStorage(), path);
  await putFile(storageRef, localUri, {
    contentType: "image/jpeg",
    customMetadata: { uploaderUid: uid },
  });
  return getDownloadURL(storageRef);
}

export async function readDocument(
  collectionName: string,
  id: string,
): Promise<Row | null> {
  const snap = await getDoc(doc(getFirestore(), collectionName, id));
  if (!snap.exists()) return null;
  return { id: snap.id, data: (snap.data() ?? {}) as Record<string, unknown> };
}

export async function listCollection(collectionName: string): Promise<Row[]> {
  const snap = await getDocs(collection(getFirestore(), collectionName));
  return snap.docs.map((item) => ({
    id: item.id,
    data: item.data() as Record<string, unknown>,
  }));
}

export async function queryEquals(
  collectionName: string,
  field: string,
  value: string,
  also?: { field: string; value: string },
): Promise<Row[]> {
  const filters = also
    ? [where(also.field, "==", also.value), where(field, "==", value)]
    : [where(field, "==", value)];
  const snap = await getDocs(query(collection(getFirestore(), collectionName), ...filters));
  return snap.docs.map((item) => ({
    id: item.id,
    data: item.data() as Record<string, unknown>,
  }));
}

export async function queryEqualsInBox(
  collectionName: string,
  equals: readonly { field: string; value: string }[],
  latitudeField: string,
  longitudeField: string,
  box: { minLat: number; maxLat: number; minLng: number; maxLng: number },
): Promise<Row[]> {
  const snap = await getDocs(
    query(
      collection(getFirestore(), collectionName),
      ...equals.map((item) => where(item.field, "==", item.value)),
      where(latitudeField, ">=", box.minLat),
      where(latitudeField, "<=", box.maxLat),
      where(longitudeField, ">=", box.minLng),
      where(longitudeField, "<=", box.maxLng),
    ),
  );
  return snap.docs.map((item) => ({
    id: item.id,
    data: item.data() as Record<string, unknown>,
  }));
}

export async function queryWhereAll(
  collectionName: string,
  filters: readonly { field: string; value: string }[],
): Promise<Row[]> {
  const constraints = filters.map((filter) => where(filter.field, "==", filter.value));
  const snap = await getDocs(query(collection(getFirestore(), collectionName), ...constraints));
  return snap.docs.map((item) => ({
    id: item.id,
    data: item.data() as Record<string, unknown>,
  }));
}

export async function queryIncludes(
  collectionName: string,
  field: string,
  values: readonly string[],
  also?: { field: string; value: string },
): Promise<Row[]> {
  const unique = [...new Set(values)];
  const groups: string[][] = [];
  for (let index = 0; index < unique.length; index += 10)
    groups.push(unique.slice(index, index + 10));
  const snaps = await Promise.all(
    groups.map((group) =>
      getDocs(
        query(
          collection(getFirestore(), collectionName),
          ...(also ? [where(also.field, "==", also.value)] : []),
          where(field, "in", group),
        ),
      ),
    ),
  );
  return snaps.flatMap((snap) =>
    snap.docs.map((item) => ({
      id: item.id,
      data: item.data() as Record<string, unknown>,
    })),
  );
}

export async function mergeDocument(
  collectionName: string,
  id: string,
  data: Record<string, unknown>,
): Promise<void> {
  await setDoc(doc(getFirestore(), collectionName, id), data, { merge: true });
}

export async function commitWrites(
  operations: readonly {
    kind: "set" | "update";
    collectionName: string;
    id: string;
    data: Record<string, unknown>;
  }[],
): Promise<void> {
  const batch = writeBatch(getFirestore());
  for (const operation of operations) {
    const reference = doc(
      getFirestore(),
      operation.collectionName,
      operation.id,
    );
    if (operation.kind === "set") batch.set(reference, operation.data);
    else batch.update(reference, operation.data);
  }
  await batch.commit();
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(getAuth(), email, password);
}

export async function createEmailAccount(email: string, password: string) {
  return createUserWithEmailAndPassword(getAuth(), email, password);
}

export async function sendPasswordReset(email: string) {
  await sendPasswordResetEmail(getAuth(), email);
}

export async function signOutFirebase(): Promise<void> {
  await signOut(getAuth());
}

export async function deleteFirebaseAccount(): Promise<void> {
  const user = getAuth().currentUser;
  if (!user) throw new Error('missing-user');
  await deleteUser(user);
}

export async function updateAuthProfile(
  displayName: string,
  photoUrl: string | null,
): Promise<void> {
  const user = getAuth().currentUser;
  if (!user) return;
  await updateProfile(user, { displayName, photoURL: photoUrl ?? undefined });
}

export function fromFirebaseError(
  error: unknown,
  fallback: string,
): Result<never> {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  if (code.includes("permission-denied")) {
    return fail(
      "permission_denied",
      "Você não tem permissão para esta ação.",
      error,
    );
  }
  if (code.includes("unavailable") || code.includes("network")) {
    return fail("network", "Sem conexão com o servidor. Tente de novo.", error);
  }
  return fail("unknown", fallback, error);
}

export function authErrorMessage(error: unknown, fallback: string): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  if (
    code.includes("invalid-credential") ||
    code.includes("wrong-password") ||
    code.includes("user-not-found") ||
    code.includes("invalid-email")
  ) {
    return "E-mail ou senha inválidos.";
  }
  if (code.includes("email-already-in-use")) {
    return "Este e-mail já está em uso. Entre ou redefina a senha.";
  }
  if (code.includes("weak-password")) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }
  if (code.includes("too-many-requests"))
    return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  if (code.includes("network"))
    return "Sem conexão. Verifique a internet e tente de novo.";
  if (code.includes("operation-not-allowed")) {
    return "O login por e-mail ainda não está habilitado no Firebase.";
  }
  return fallback;
}
