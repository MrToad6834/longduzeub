// Accès au stockage partagé (Firestore). Fichier source : il est assemblé avec Firebase dans partage.js.
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, connectAuthEmulator } from "firebase/auth";
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc, connectFirestoreEmulator } from "firebase/firestore/lite";
export async function ouvrir(reglages) {
  const { emulateur, ...config } = reglages;
  const app = initializeApp(config), auth = getAuth(app), db = getFirestore(app);
  if (emulateur) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8080); }
  await auth.authStateReady();
  const id = (auth.currentUser ?? (await signInAnonymously(auth)).user).uid;
  const joueurs = code => collection(db, "groupes", code, "joueurs");
  return {
    id,
    lire: async code => (await getDocs(joueurs(code))).docs.map(d => ({ ...d.data(), id: d.id })),
    ecrire: (code, j) => setDoc(doc(joueurs(code), id), j),
    effacer: code => deleteDoc(doc(joueurs(code), id)),
  };
}
