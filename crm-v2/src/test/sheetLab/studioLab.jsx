import { useState } from 'react';
import Sheet from '../../features/worksheet-studio/engine/Sheet.jsx';
import { addItem } from '../../features/worksheet-studio/engine/addItem.js';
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
  // the sheet's own tools (a bubble's ✎ / ×, „+ Lisa …”) change the block as in the constructor
  const patch = (id, data) => setDoc((current) => ({ ...current, blocks: current.blocks.map((block) => (block.id === id ? { ...block, data: { ...block.data, ...data } } : block)) }));
  const update = (next) => setDoc((current) => ({ ...current, blocks: current.blocks.map((block) => (block.id === next.id ? next : block)) }));
  if (view === 'teacher') {
    const staff = { uid: 'lab-teacher', roles: ['teacher'] };
    return <div className="ws-studio" style={{ background: '#fff' }}><TeacherPagePanel page={doc.meta?.teacherPage} user={staff} defaultOpen /><AnswerKeyView doc={doc} /><Sheet doc={doc} mode="print" transcripts={{ role: 'staff' }} /></div>;
  }
  if (view === 'print') return <div className="ws-studio" style={{ background: '#fff' }}><Sheet doc={doc} mode="print" /></div>;
  return <div className="ws-studio lab-studio" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 12, background: '#f3f5fa', alignItems: 'flex-start' }}>
    <div style={{ flex: '1 1 320px', minWidth: 0, overflow: 'auto' }}><Sheet doc={doc} mode="edit" selectedId={selectedId} onSelect={setSelectedId} onPatch={patch} onAddItem={(id) => setDoc((current) => ({ ...current, blocks: current.blocks.map((block) => (block.id === id ? addItem(block) : block)) }))} /></div>
    {selected ? <aside className="lab-inspector" style={{ flex: '0 1 340px', minWidth: 0, padding: 12, border: '1px solid #d6d9e4', borderRadius: 12, background: '#fff' }}><BlockInspector key={selected.id} block={selected} doc={doc} update={update} /></aside> : null}
  </div>;
}

// sheet-lab.html?view=studio: the whole constructor (top bar, „Aa” menu, drawer, canvas) on a fake repository, for
// screenshots of the editor (docs/WORKSHEET_STUDIO_V1.md); nothing is saved anywhere
export async function renderStudioPage(root, doc, user) {
  const [{ MemoryRouter, Route, Routes }, { AuthContext }, { default: WorksheetStudioPage }] = await Promise.all([
    import('react-router-dom'), import('../../app/AuthContext.jsx'), import('../../features/worksheet-studio/WorksheetStudioPage.jsx'),
  ]);
  const repository = {
    load: async () => ({ document: doc, source: 'worksheetDoc', lesson: { id: 'lab-lesson' }, status: 'draft' }),
    save: async () => ({ id: 'lab-lesson', created: false, title: doc.meta?.title || '' }),
    // a picture stays in the browser (the real intake: downscale, white bands cut), nothing is uploaded
    uploadImage: async (file) => {
      const { prepareImageFile } = await import('../../features/worksheet-studio/engine/image.js');
      const { blob, width, height } = await prepareImageFile(file);
      return { src: URL.createObjectURL(blob), width, height, focus: { x: 50, y: 50 } };
    },
    uploadAudio: async () => null,
  };
  const empty = { list: async () => [], save: async () => ({}), create: async () => ({}), remove: async () => {} };
  root.render(
    <MemoryRouter initialEntries={['/library/worksheets/lab-lesson']}>
      <AuthContext.Provider value={{ user }}>
        <Routes><Route path="/library/worksheets/:lessonId" element={<WorksheetStudioPage repository={repository} templates={empty} mediaBank={empty} />} /></Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}
