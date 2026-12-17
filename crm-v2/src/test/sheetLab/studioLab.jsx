import { useState } from 'react';
import Sheet from '../../features/worksheet-studio/engine/Sheet.jsx';
import { BlockInspector } from '../../features/worksheet-studio/editor/Inspector.jsx';
import '../../features/worksheet-studio/worksheetStudio.css';
import TeacherPagePanel from '../../features/worksheet-studio/TeacherPagePanel.jsx';
import AnswerKeyView from '../../features/worksheet-studio/AnswerKeyView.jsx';

// The sheet as the constructor draws it, without the constructor's repositories (sheet-lab.html?view=edit | print):
//   view=print  the paper view (Trükivaade), also what the browser prints
//   view=teacher the teacher's paper: the teacher page, the answer key, the sheet with the teacher's texts
//   view=edit   the editing view with the block inspector of the first block of type &pick=<type> (default notice)
export function StudioLab({ doc: initial, view, pick = 'notice' }) {
  const [doc, setDoc] = useState(initial);
  const [selectedId, setSelectedId] = useState(() => initial.blocks.find((block) => block.type === pick)?.id || null);
  const selected = doc.blocks.find((block) => block.id === selectedId) || null;
  const update = (next) => setDoc((current) => ({ ...current, blocks: current.blocks.map((block) => (block.id === next.id ? next : block)) }));
  if (view === 'teacher') {
    const staff = { uid: 'lab-teacher', roles: ['teacher'] };
    return <div className="ws-studio" style={{ background: '#fff' }}><TeacherPagePanel page={doc.meta?.teacherPage} user={staff} defaultOpen /><AnswerKeyView doc={doc} /><Sheet doc={doc} mode="print" transcripts={{ role: 'staff' }} /></div>;
  }
  if (view === 'print') return <div className="ws-studio" style={{ background: '#fff' }}><Sheet doc={doc} mode="print" /></div>;
  return <div className="ws-studio lab-studio" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 12, background: '#f3f5fa', alignItems: 'flex-start' }}>
    <div style={{ flex: '1 1 320px', minWidth: 0, overflow: 'auto' }}><Sheet doc={doc} mode="edit" selectedId={selectedId} onSelect={setSelectedId} /></div>
    {selected ? <aside className="lab-inspector" style={{ flex: '0 1 340px', minWidth: 0, padding: 12, border: '1px solid #d6d9e4', borderRadius: 12, background: '#fff' }}><BlockInspector key={selected.id} block={selected} doc={doc} update={update} /></aside> : null}
  </div>;
}
