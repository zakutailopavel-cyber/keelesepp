import { useEffect, useMemo, useState } from 'react';
import { homeworkService } from '../../services/firebase/homework.js';

/**
 * The group room's sheets (owner 2026-12-21): each member's own copies (worksheetAssignments with liveRoomKey = the group
 * room id), read with the same subscription a 1:1 room uses (`subscribeRoomWorksheets`, no new query or rule). The
 * teacher reads every member's copies (staff may read their students' assignments); a student only his own.
 * → { byStudent: { studentId: [assignment] }, error }
 */
export function useGroupSheets({ roomId, studentIds = [], enabled = true, homework = homeworkService }) {
  const [byStudent, setByStudent] = useState({});
  const [error, setError] = useState('');
  const key = [...new Set(studentIds.filter(Boolean))].sort().join(',');
  useEffect(() => {
    if (!enabled || !roomId || !key || typeof homework?.subscribeRoomWorksheets !== 'function') return undefined;
    const ids = key.split(',');
    const stops = ids.map((studentId) => {
      try {
        return homework.subscribeRoomWorksheets({ studentId, roomKey: roomId }, (items) => {
          setByStudent((current) => ({ ...current, [studentId]: items || [] }));
        }, (nextError) => setError(nextError?.message || 'Töölehti ei saanud lugeda.'));
      } catch (nextError) {
        globalThis.queueMicrotask(() => setError(nextError?.message || 'Töölehti ei saanud lugeda.'));
        return null;
      }
    });
    return () => stops.forEach((stop) => { try { stop?.(); } catch { /* already closed */ } });
  }, [enabled, roomId, key, homework]);
  return useMemo(() => ({ byStudent, error }), [byStudent, error]);
}
