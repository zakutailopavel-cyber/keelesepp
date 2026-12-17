import { Timestamp, collection, onSnapshot, query, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// the administrator reads the answers of the last 60 days (firestore.rules: announcementResponses read = admin)
export const announcementResponsesService = {
  subscribeRecent(onData, onError, days = 60) {
    const { db } = requireFirebaseClient();
    const since = Timestamp.fromMillis(Date.now() - days * 24 * 3600 * 1000);
    return onSnapshot(query(collection(db, 'announcementResponses'), where('updatedAt', '>=', since)),
      (snapshot) => onData(snapshot.docs.map((item) => item.data())), onError);
  },
};
