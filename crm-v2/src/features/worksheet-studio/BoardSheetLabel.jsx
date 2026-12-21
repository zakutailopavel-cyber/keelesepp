// „Lisatud tunnis · <title>” over a sheet on the lesson board (owner OK on mockup B, 2026-12-20): the same one line for
// the teacher (LiveWorksheetView) and the learner (DocWorksheetPlayer), so both copies of the sheet stay at the same
// place under the board's drawings
export default function BoardSheetLabel({ title }) {
  return <p className="ws-board-label"><span>Lisatud tunnis</span><b>{title || 'Tööleht'}</b></p>;
}
