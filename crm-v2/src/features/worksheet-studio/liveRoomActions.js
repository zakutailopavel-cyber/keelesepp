import { createContext } from 'react';

// What the lesson room (live-classroom/LiveRoom.jsx) lends to the teacher's sheet on its board, for the block menu
// (LiveBlockMenu.jsx): { invitationId, studentId, startTimer(ms, label) | null, notify(text), planSlot } — planSlot: the
// element of the teacher's side panel („Plaan”) the sheet puts its teacher page into (TeacherSidePanel). Outside a lesson room —
// the „Otse tunnis” page, the preparation room — it is null: the sheet offers only what works there.
export const LiveRoomActionsContext = createContext(null);
