import { useEffect, useState } from 'react';
import { studentWordsService } from '../../services/firebase/studentWords.js';

// The words of one or more student cards, live and merged (for the pet, the dashboards). `loaded` is true once every
// card has answered once (or failed) — „Harjuta” started from home's „Alusta” waits for it, so the day's steps are known.
export function useStudentWordsState(studentIds = [], service = studentWordsService) {
  const [lists, setLists] = useState({});
  const key = studentIds.filter(Boolean).join('|');
  useEffect(() => {
    const stops = key.split('|').filter(Boolean).map((id) => {
      try {
        return service.subscribeForStudent(id, (items) => setLists((current) => ({ ...current, [id]: items })), () => setLists((current) => ({ ...current, [id]: current[id] || [] })));
      } catch {
        setLists((current) => ({ ...current, [id]: current[id] || [] }));
        return () => {};
      }
    });
    return () => stops.forEach((stop) => stop?.());
  }, [key, service]);
  const ids = key.split('|').filter(Boolean);
  return { words: ids.flatMap((id) => lists[id] || []), loaded: ids.length > 0 && ids.every((id) => Array.isArray(lists[id])) };
}

export function useStudentWords(studentIds = [], service = studentWordsService) {
  return useStudentWordsState(studentIds, service).words;
}
