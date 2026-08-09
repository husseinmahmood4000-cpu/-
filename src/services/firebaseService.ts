import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  INITIAL_SUPPLIERS, 
  INITIAL_POS, 
  INITIAL_QUOTES, 
  INITIAL_SAMPLES, 
  INITIAL_INSPECTIONS, 
  INITIAL_GRNS, 
  INITIAL_PAYMENTS, 
  DEFAULT_SETTINGS 
} from '../data/initialData';

// Helper to seed Firestore if empty
export async function seedFirestoreIfEmpty() {
  try {
    const posSnap = await getDocs(collection(db, 'pos'));
    if (posSnap.empty) {
      console.log('Seeding initial data into Firestore...');
      const batch = writeBatch(db);

      INITIAL_SUPPLIERS.forEach(s => batch.set(doc(db, 'suppliers', s.id), s));
      INITIAL_POS.forEach(p => batch.set(doc(db, 'pos', p.id), p));
      INITIAL_QUOTES.forEach(q => batch.set(doc(db, 'quotes', q.id), q));
      INITIAL_SAMPLES.forEach(s => batch.set(doc(db, 'samples', s.id), s));
      INITIAL_INSPECTIONS.forEach(i => batch.set(doc(db, 'inspections', i.id), i));
      INITIAL_GRNS.forEach(g => batch.set(doc(db, 'grns', g.id), g));
      INITIAL_PAYMENTS.forEach(p => batch.set(doc(db, 'payments', p.id), p));
      batch.set(doc(db, 'settings', 'system_config'), DEFAULT_SETTINGS);

      await batch.commit();
      console.log('Firestore initial data seeded successfully!');
    }
  } catch (error) {
    console.error('Error seeding Firestore:', error);
  }
}

// Generic subscription hook
export function subscribeToCollection<T>(collectionName: string, callback: (data: T[]) => void) {
  const colRef = collection(db, collectionName);
  return onSnapshot(colRef, (snapshot) => {
    const items: T[] = [];
    snapshot.forEach((docSnap) => {
      items.push({ ...docSnap.data(), id: docSnap.id } as T);
    });
    callback(items);
  }, (error) => {
    console.error(`Error subscribing to ${collectionName}:`, error);
  });
}

// Generic document setter / update
export async function saveDocument(collectionName: string, docId: string, data: any) {
  try {
    await setDoc(doc(db, collectionName, docId), data, { merge: true });
  } catch (error) {
    console.error(`Error saving document to ${collectionName}:`, error);
    throw error;
  }
}

// Generic document deletion
export async function removeDocument(collectionName: string, docId: string) {
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    console.error(`Error removing document from ${collectionName}:`, error);
    throw error;
  }
}
