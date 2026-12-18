import { collection, doc, documentId, getDoc, getDocs, query, where } from 'firebase/firestore';

// Several `users` documents by id (ARCHITECTURE.md „Firestore ownership” → users). The administrator reads every account; a teacher
// reads staff accounts and the accounts linked (users.linkedStudentIds) to the own students' cards. A batch query
// (`documentId() in`, ≤ 30 ids) is tried first; when the rules refuse it (one account in the batch is not the
// teacher's), each id is read alone and the refused ones are left out. Returns the document snapshots that exist.
export async function readUserDocs(db, ids = []) {
  const unique = [...new Set(ids.map((id) => String(id || '').trim()).filter(Boolean))];
  if (!unique.length) return [];
  const chunks = Array.from({ length: Math.ceil(unique.length / 30) }, (_, index) => unique.slice(index * 30, index * 30 + 30));
  const parts = await Promise.all(chunks.map(async (chunk) => {
    try {
      const snapshot = await getDocs(query(collection(db, 'users'), where(documentId(), 'in', chunk)));
      return snapshot.docs;
    } catch {
      const single = await Promise.all(chunk.map((id) => getDoc(doc(db, 'users', id)).catch(() => null)));
      return single.filter((item) => item?.exists());
    }
  }));
  return parts.flat();
}
