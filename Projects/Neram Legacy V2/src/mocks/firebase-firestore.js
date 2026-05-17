export const getFirestore = () => ({ name: '[MockFirestore]' });

export function collection(db, collectionName) {
  return { collectionName };
}

export function addDoc(collectionRef, docData) {
  console.log(`[MockFirestore] Adding document to collection ${collectionRef.collectionName}:`, docData);
  try {
    const listKey = `neram_legacy_firestore_${collectionRef.collectionName}`;
    const existing = JSON.parse(localStorage.getItem(listKey) || '[]');
    const newDoc = {
      id: `doc_${Math.random().toString(36).substr(2, 9)}`,
      ...docData
    };
    existing.push(newDoc);
    localStorage.setItem(listKey, JSON.stringify(existing));
    return Promise.resolve({ id: newDoc.id });
  } catch (e) {
    console.error("Firestore mock addDoc error:", e);
    return Promise.reject(e);
  }
}

export function serverTimestamp() {
  return new Date().toISOString();
}
