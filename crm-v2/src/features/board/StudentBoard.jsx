import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalDistributeCenter, AlignStartHorizontal, AlignStartVertical, AlignVerticalDistributeCenter, ArrowLeftRight, ArrowUpRight, BookOpen, BookmarkPlus, ChevronDown, MessageSquareText, Spline, Circle, ClipboardList, Copy, Crosshair, Eraser, Highlighter, FilePlus2, FileText, Images, MoreHorizontal, Hand, ImagePlus, Maximize, Minus, MousePointer2, PenLine, Plus, Shapes, Square, StickyNote, Trash2, Type, X } from 'lucide-react';
import { Suspense, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { lazyComponent } from '../../app/lazyComponent.js';
import { createPortal } from 'react-dom';
import { Button, LoadingState } from '../../components/ui/index.js';
import { studentBoardService } from '../../services/firebase/studentBoard.js';
import { COLORS, FONTS, NOTE_COLORS, ROOM_COLORS, SIZES, clampPoint, clampView, scrollbarFor, scrollView, fitPage, fitView, fitSheet, keepSheetInside, WORKSHEET_WIDTH, worksheetPageTitle, fontCss, imageSize, movable, noteBox, pageBounds, pathFor, screenToWorld, shapeFromDrag, teacherMaterial, textAt, textBox, textBoxOf, TEXT_MIN_WIDTH, withTypedText, wheelView, zoomAt, pinchView, focusShift,
  BACKGROUNDS, MARKER_COLORS, POINTER_TOOL, backgroundOf, boardTool, copyData, fitRect, frameFrom, growBounds, isMarker, markerColor, markerWidth, movePatch, resizePatch, touchesBox, unionBounds, viewRect, zoomToBox } from './boardModel.js';
import { EMPTY_REMOTE, TYPING_KEEPALIVE_MS, createThrottle, cursorMessage, draftMessage, dropStale, moveMessage, reduceRemote, remoteOnPage, typingMessage, viewMessage } from './liveDrafts.js';
import { SheetFlowContext } from '../worksheet-studio/sheetFlow.js';
import { studentNotesService } from '../../services/firebase/studentNotes.js';
import { worksheetTemplatesService } from '../../services/firebase/worksheetTemplates.js';
import { ARROW_TOOLS, arrowFromDrag, arrowHeads, arrowPathD, bendPatch, calloutBox, curveMiddle, endpointPatch, isArrowLike } from './arrows.js';
import { INK_BOX, RULE_CHIP_SIZE, anchorTint, bookmarkElement, bookmarkEmpty, isAnchoredBookmark, isBookmark, isRuleBookmark, isRuleChip, notePatch, noteRecord } from './bookmarkModel.js';
import { anchorFromOffsets, anchorFromPoint, blockHeadAnchor, anchorFromRange, anchorLabel, locateAnchor, spotOf } from './bookmarkAnchor.js';
import { BoardBookmarkContext } from './bookmarkContext.js';
import { spanCss, spansOf, textPatch } from './richText.js';
import BookmarkDialog from './BookmarkDialog.jsx';
import { HOLD_MS, finishStroke, recognizeShape, smoothPathFor, streamlinePoint } from './ink.js';
import { useInkReveal } from './useInkReveal.js';
import RuleCard from '../grammar-rules/RuleCard.jsx';
import BoardLanguageTools from './BoardLanguageTools.jsx';
import BoardPageTabs from './BoardPageTabs.jsx';
import BoardTextEditor from './BoardTextEditor.jsx';
import { caretOffsetAt, isTextField, isTypingKey } from './textInput.js';
import { MEDIA_MIME, mediaElement, placeableImage, readPayload } from './mediaSearch.js';
import { selectionText } from './selectionText.js';
import { isWorksheetPage } from './lessonBoards.js';
import BlankFillText, { GapTextBox } from './BlankFillText.jsx';
import { fillPatch, fillable } from './blankFill.js';
import { HANDLES, alignPatches, createOrderKeeper, distributePatches, groupResizePatches, handleCursor, handlePoint, nudgeOf, pasteAt, resizeBox, selectableIds } from './selection.js';
import './board.css';

// „Pildid” (search pictures and drag them onto the board): its own chunk, loaded when the teacher opens it
const MediaSearchPanel = lazyComponent(() => import('./MediaSearchPanel.jsx'));
// „📘 Reegel” (teacher, owner 2026-12-12): one search over the grammar rules; its own chunk as well
const RuleSearchPanel = lazyComponent(() => import('../grammar-rules/RuleSearchPanel.jsx'));

// One pointer, „Vali ja täida” (owner 2026-11-05, it replaced „Täida töölehte” + „Vali ja liiguta”): the worksheet's
// fields take clicks and typing as before, a click on the board's own part (text, note, picture, shape, arrow, sticker)
// selects it, a drag moves it, its handles resize it, Delete removes it; a click on an empty place clears the selection.
const TOOLS = [
  [POINTER_TOOL, 'Vali ja täida', MousePointer2, 'Vali ja täida (V): kirjuta töölehele, vali ja liiguta tahvli osi'],
  ['pen', 'Pliiats', PenLine],
  ['marker', 'Marker', Highlighter],
  ['note', 'Märkmepaber', StickyNote],
  ['text', 'Tekst', Type],
  ['rect', 'Ristkülik', Square],
  ['ellipse', 'Ellips', Circle],
  ['arrow', 'Nool', ArrowUpRight],
  ['curve', 'Kaarnool', Spline],
  ['double', 'Kahepoolne nool', ArrowLeftRight],
  ['callout', 'Viide tekstiga', MessageSquareText],
  ['bookmark', 'Järjehoidja / Kleebis', BookmarkPlus],
  ['eraser', 'Kustutaja', Eraser],
  ['hand', 'Liiguta tahvlit', Hand],
];
// Live Classroom, teacher: a pointer the student sees on the same page (sent over the call, nothing is saved)
const LASER_TOOL = ['laser', 'Osuti', Crosshair];
// „Joonda” in the selection's toolbar (2 or more selected): edges and middles, as in Miro / tldraw
const ALIGN_BUTTONS = [
  ['left', 'Joonda vasakule', AlignStartVertical], ['center', 'Joonda keskele (rõhtsalt)', AlignCenterVertical], ['right', 'Joonda paremale', AlignEndVertical],
  ['top', 'Joonda üles', AlignStartHorizontal], ['middle', 'Joonda keskele (püstiselt)', AlignCenterHorizontal], ['bottom', 'Joonda alla', AlignEndHorizontal],
];
const MOD_KEY = /Mac|iPhone|iPad/.test(globalThis.navigator?.platform || globalThis.navigator?.userAgent || '') ? '⌘' : 'Ctrl+';
const SHAPE_KEYS = ['rect', 'ellipse', 'arrow', 'curve', 'double', 'callout'];
const SHAPES = TOOLS.filter(([key]) => SHAPE_KEYS.includes(key));
// drawing tools: while one of them drags, the page's text must not get selected (owner 2026-11-04: blue selection)
const DRAW_TOOLS = new Set(['pen', 'marker', 'eraser', 'select', 'hand', 'laser', ...SHAPE_KEYS]);
// what „Vali ja täida” grabs on a worksheet page: the board's own parts, their handles and the selection's buttons
const BOARD_PART = '[data-element-id], [data-handle], .sb-selbar, .sb-ctx';
const META = ['id', 'updatedAt', 'updatedByUid', 'updatedByName', 'lastClientId', 'revision'];
const plain = (element) => Object.fromEntries(Object.entries(element).filter(([key]) => !META.includes(key)));
const HISTORY_LIMIT = 50;
// „Järjehoidja” on a word: a press this long (ms) or a second tap this soon takes its whole sentence
const LONG_PRESS = 550;
const DOUBLE_TAP = 280;
// a task of the sheet (its outermost block) and its first words, for „📘 Reegel”
const topBlock = (node) => {
  let top = node || null;
  for (let up = top?.parentElement?.closest?.('[data-block]'); up; up = up.parentElement?.closest?.('[data-block]')) top = up;
  return top;
};
// what a task shows on screen (text lines, fields, pictures): a rule chip is put beside it, not over it
const busyRects = (block) => {
  const doc = block.ownerDocument;
  const rects = [];
  const walker = doc.createTreeWalker(block, 4);
  for (let node = walker.nextNode(), seen = 0; node && seen < 400; node = walker.nextNode(), seen += 1) {
    if (!node.textContent.trim()) continue;
    const range = doc.createRange();
    range.selectNodeContents(node);
    for (const rect of range.getClientRects?.() || []) if (rect.width) rects.push(rect);
  }
  block.querySelectorAll('input, textarea, select, button, img, svg, canvas, video, audio, [contenteditable="true"]').forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.width) rects.push(rect);
  });
  return rects;
};
const blockLabel = (block) => {
  const head = block.querySelector('h1, h2, h3, h4, h5, b, strong') || block;
  const words = String(head.textContent || '').replace(/\s+/g, ' ').trim();
  return words.length > 60 ? `${words.slice(0, 57)}…` : words;
};

/**
 * The student's persistent board (and the v1 lesson pages), shared live by the student, parents and the teacher.
 * variant="room" is the Live Classroom layout: floating tool dock, style panel, zoom badge; the room drives undo/redo
 * and inserts materials through `controllerRef`, and gets the history state through `onHistoryChange`.
 */
// a phone (or a narrow window): a worksheet page is read as a one-column page with the finger's own scrolling
// (also a phone held sideways: a low window); a tablet keeps the board with the teacher's drawings and can switch
const NARROW = '(max-width: 700px), (max-height: 500px)';
const TABLET = '(pointer: coarse) and (max-width: 1366px)';
function useNarrowScreen(media = NARROW) {
  const [narrow, setNarrow] = useState(() => Boolean(globalThis.matchMedia?.(media).matches));
  useEffect(() => {
    const query = globalThis.matchMedia?.(media);
    if (!query) return undefined;
    const change = () => setNarrow(query.matches);
    query.addEventListener?.('change', change);
    return () => query.removeEventListener?.('change', change);
  }, [media]);
  return narrow;
}

// While a board is on screen the page itself never swipes sideways: a two-finger move on a Mac trackpad over the board
// was the browser's back / forward gesture (owner 2026-11-04). Counted, since a teacher's workspace can hold two boards.
let noSwipeBoards = 0;

// the same element in two snapshots (the server time of a write may come later; it is not drawn)
function sameElement(a, b) {
  if (a === b) return true;
  const keys = Object.keys(b).filter((key) => key !== 'updatedAt');
  if (keys.length !== Object.keys(a).filter((key) => key !== 'updatedAt').length) return false;
  return keys.every((key) => a[key] === b[key] || (a[key] && b[key] && typeof a[key] === 'object' && typeof b[key] === 'object' && JSON.stringify(a[key]) === JSON.stringify(b[key])));
}
function useNoHistorySwipe() {
  useEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!root) return undefined;
    noSwipeBoards += 1;
    root.classList.add('sb-no-swipe');
    return () => {
      noSwipeBoards = Math.max(0, noSwipeBoards - 1);
      if (!noSwipeBoards) root.classList.remove('sb-no-swipe');
    };
  }, []);
}

export default function StudentBoard({
  studentId, user, staff = false, service = studentBoardService, variant = 'page',
  controllerRef, onHistoryChange, uploadImage, newPageTitle, initialPageId = '', worksheet: singleWorksheet = null, worksheets: worksheetList = null, pastWorksheets = null,
  onPageChange, onPointer, pointer = null, onAssignPage,
  // Live Classroom: the other side's drawing, typing, dragging and cursor over the call (liveDrafts.js);
  // `presenting` (teacher) sends the visible part of the board, `followView` (student) shows it, `onFollowBreak` when
  // the student moves the board himself
  live = null, presenting = false, followView = false, onFollowBreak,
  // Live Classroom: how much of the board's right edge the video tiles cover; a worksheet is fitted beside them
  insetRight = 0,
  // the lesson room's invitation: the teacher's „Lisa sõnastikku” on the board is a word of this lesson
  lessonId = '',
  // „Järjehoidja / Kleebis”: the bookmarks are kept for the student in „Minu vead” (studentNotes)
  noteService = studentNotesService,
  // „Pildid”: the school picture bank to search (tests / sheet-lab pass their own; default mediaBankService)
  mediaBank,
  // „📘 Reegel” → „Minu reeglid”: the worksheet block templates (worksheetTemplatesService; tests / sheet-lab pass their own)
  ruleTemplates = worksheetTemplatesService,
  // Live Classroom (student): which worksheet pages are tabs — { hidden: Set<sheetId> (no tab unless open),
  // closable: Set<sheetId> (a × after the tab), onClose(sheetId), extra(pagedSheetIds) → node after the tabs }
  sheetTabs = null,
  compactTabs = false,
  // the student's own board (/board): what a worksheet page „Tööleht: …” shows when its sheet is not known here (the
  // sheet lies under the page only in the lesson) — (page) → node, instead of a bare „Tühi tahvel”
  sheetPageFallback = null,
}) {
  const room = variant === 'room';
  useNoHistorySwipe();
  const [pages, setPages] = useState([]);
  const [pageId, setPageId] = useState(initialPageId || null);
  // Elements of the open page; tagged with the page they belong to, so a page switch never shows stale elements.
  const [loaded, setLoaded] = useState({ key: '', items: [] });
  const [error, setError] = useState('');
  // the default tool on every page is the pointer; an old id (`fill`, „Täida töölehte”) is the same tool (boardTool)
  const [tool, setToolState] = useState(POINTER_TOOL);
  const setTool = useCallback((key) => setToolState(boardTool(key)), []);
  const [color, setColor] = useState(COLORS[0]);
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0]);
  const [size, setSize] = useState('M');
  const [font, setFont] = useState('sans');
  const [width, setWidth] = useState(SIZES.M.pen);
  const [shapesOpen, setShapesOpen] = useState(false);
  const [stylesOpen, setStylesOpen] = useState(() => !globalThis.matchMedia?.('(max-width: 760px)')?.matches);
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [draft, setDraft] = useState(null);
  // the open text editor: { id, session, text, spans?, caret? } — what it opened with (BoardTextEditor keeps the typing)
  const [editing, setEditing] = useState(null);
  const editorRef = useRef(null);
  // what is in the open editor now ({ text, spans }): typing never re-renders the board (tahvel audit 2026-12-20, P1)
  const draftRef = useRef({ text: '', spans: undefined });
  const sessionSeq = useRef(0);
  // new elements on their way to the server (tahvel audit T1): shown and editable at once, { key: page, element }
  const [pending, setPending] = useState([]);
  // local id → Promise<id on the server | null> (the id differs only for a service without its own ids)
  const created = useRef(new Map());
  const [history, setHistory] = useState({ undo: [], redo: [] });
  const [uploading, setUploading] = useState(false);
  // selection (tool „Vali”): ids; while dragging, the moved / resized preview and the selection frame
  const [selected, setSelected] = useState([]);
  const [moving, setMoving] = useState(null);
  const [resizing, setResizing] = useState(null);
  const [marquee, setMarquee] = useState(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  // „Vali ja täida” on a worksheet: the drawing layer lets clicks through to the sheet except on the board's own parts;
  // while one of them is being moved or resized the whole layer takes the pointer (ends with any release, as the block)
  const [grabbing, setGrabbing] = useState(false);
  // the pointer is over a player of the worksheet (owner 2026-10-29: „учитель должен мочь открыть аудиозапись прямо во
  // время урока”): the board lets the click through to the player whatever tool is on, not only with „Vali ja täida”
  const [overMedia, setOverMedia] = useState(false);
  const [marker, setMarker] = useState(MARKER_COLORS[0]);
  const clipboard = useRef([]);
  // the board's right-click menu ({ x, y, world }); an arrow-key move not saved yet ({ ids, dx, dy, timer })
  const [ctxMenu, setCtxMenu] = useState(null);
  const nudgeRef = useRef(null);
  const commitNudgeRef = useRef(null);
  const rootRef = useRef(null);
  // a finger: bigger handles on the selection (tahvel audit S12)
  const coarse = useNarrowScreen('(pointer: coarse)');
  // the open bookmark sheet: { x, y } for a new one, or { element } to change one
  const [bookmark, setBookmark] = useState(null);
  const [bookmarkSaving, setBookmarkSaving] = useState(false);
  // a rule bookmark's card (2026-12-06, „Reegel”): the element whose rule is shown
  const [ruleCard, setRuleCard] = useState(null);
  // an anchored bookmark (owner 2026-11-09): „Järjehoidja” over a text selected in the sheet, the popups of the sheet
  // (the teacher's „Märkus / Analüüs”) to close when a bookmark sheet opens, a word tapped with the tool waiting for a
  // second tap (= its sentence)
  const [selChip, setSelChip] = useState(null);
  const sheetPopups = useRef(new Set());
  const pendingWord = useRef(null);
  const bookmarkSeq = useRef(0);
  // „Pildid” panel (teacher in the live room) and the result being put on the board
  const [mediaOpen, setMediaOpen] = useState(false);
  // „📘 Reegel”: the search panel and where the chosen rule will go ({ x, y, label })
  const [ruleSpot, setRuleSpot] = useState(null);
  const [rulePlacing, setRulePlacing] = useState(false);
  // the task of the sheet the teacher last pressed: the rule goes next to it
  const lastBlock = useRef('');
  const [placing, setPlacing] = useState('');
  // the rich text editor of an open text element
  const richRef = useRef(null);
  // the paper of each page (dots, grid, lines, plain), shared by everyone with the board
  const [backgrounds, setBackgrounds] = useState({});
  useEffect(() => {
    if (!service.subscribeBackgrounds) return undefined;
    try { return service.subscribeBackgrounds(studentId, setBackgrounds, () => setBackgrounds({})); } catch { return undefined; }
  }, [service, studentId]);
  const svgRef = useRef(null);
  const gesture = useRef(null);
  const fileInput = useRef(null);
  // ── live: what the other side is doing right now (nothing of it is saved) ──
  const [remote, setRemote] = useState(EMPTY_REMOTE);
  useEffect(() => live?.subscribe?.((message) => setRemote((current) => reduceRemote(current, message))), [live]);
  useEffect(() => {
    if (!live) return undefined;
    const timer = globalThis.setInterval(() => setRemote((current) => dropStale(current)), 1000);
    return () => globalThis.clearInterval(timer);
  }, [live]);
  const push = useMemo(() => (live?.send ? createThrottle(live.send, 40) : null), [live]);
  useEffect(() => () => push?.dispose(), [push]);
  // the text being typed goes to the other side at most every 150 ms (the last state always goes; the end at once)
  const typingPush = useMemo(() => (live?.send ? createThrottle(live.send, 150) : null), [live]);
  useEffect(() => () => typingPush?.dispose(), [typingPush]);
  // another tab or window: the cursor leaves the other side's board, as on a Miro board
  useEffect(() => {
    if (!push) return undefined;
    const hide = () => { if (globalThis.document?.visibilityState === 'hidden') push('cur', cursorMessage('', null), { now: true }); };
    globalThis.document?.addEventListener?.('visibilitychange', hide);
    return () => globalThis.document?.removeEventListener?.('visibilitychange', hide);
  }, [push]);

  useEffect(() => service.subscribePages(studentId, setPages, () => setPages([])), [service, studentId]);
  const pageKey = `${studentId}/${pageId || 'board'}`;
  // Every page is fitted once when it opens; later changes keep the user's own zoom and position.
  const fitted = useRef(new Set());
  useEffect(() => {
    // an element that did not change keeps its object, so its drawing is not built again (see `renderCached`)
    let previous = new Map();
    // the stacking order stays as first seen: a move never brings an element to the top (selection.js, audit S7)
    const keepOrder = createOrderKeeper();
    return service.subscribeElements(
    studentId,
    pageId,
    (incoming) => {
      const key = `${studentId}/${pageId || 'board'}`;
      const items = keepOrder(incoming).map((item) => { const old = previous.get(item.id); return old && sameElement(old, item) ? old : item; });
      previous = new Map(items.map((item) => [item.id, item]));
      setLoaded({ key, items });
      if (!fitted.current.has(key) && svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        if (rect.width && rect.height) {
          fitted.current.add(key);
          // content readable first (a teacher's material on a phone); an empty page shows its whole sheet
          setView(items.length ? fitView(items, rect.width, rect.height) : fitPage(pageBounds(items), rect.width, rect.height));
        }
      }
    },
    (nextError) => { setLoaded({ key: `${studentId}/${pageId || 'board'}`, items: [] }); setError(nextError?.message || 'Tahvlit ei saanud laadida.'); },
    );
  }, [service, studentId, pageId]);
  const pageTitle = pageId ? pages.find((page) => page.id === pageId)?.title || '' : '';
  useEffect(() => { onPageChange?.(pageId || '', pageTitle); }, [onPageChange, pageId, pageTitle]);
  const ready = loaded.key === pageKey;
  const livePage = pageId || '';
  const here = useMemo(() => remoteOnPage(remote, livePage), [remote, livePage]);
  // the other side's line in progress, drawn out smoothly between the messages (useInkReveal.js)
  const remoteDraft = useInkReveal(here.draft?.draft || null);
  // a text with answer boxes is as tall as the browser draws it (GapTextBox): the selection frame, the resize handle and
  // the page size follow the measured height, not the plain-text estimate (owner 2026-12-03: the frame cut the text)
  const [gapHeights, setGapHeights] = useState({});
  const reportGapHeight = useCallback((id, h) => {
    if (!(h > 0)) return;
    setGapHeights((current) => (Math.abs((current[id] || 0) - h) < 2 ? current : { ...current, [id]: h }));
  }, []);
  const elements = useMemo(() => {
    if (!ready) return [];
    const items = loaded.items.map((element) => (gapHeights[element.id] && fillable(element) ? { ...element, h: gapHeights[element.id] } : element));
    // a new text or note is on the board (and open for writing) before the server has answered
    const waiting = pending.filter((item) => item.key === pageKey && !items.some((element) => element.id === item.element.id));
    return waiting.length ? [...items, ...waiting.map((item) => item.element)] : items;
  }, [ready, loaded.items, gapHeights, pending, pageKey]);

  const byId = useMemo(() => new Map(elements.map((element) => [element.id, element])), [elements]);
  // The open worksheet (Live Classroom) is a page of the board: it lies under the drawing layer, moves and zooms with
  // the board, and what is drawn on top of it is stored on its own lesson page „Tööleht: <title>”.
  // Several worksheets can be open in one lesson (newest first); each has its own page „Tööleht: <title>”.
  const sheets = useMemo(() => (worksheetList?.length ? worksheetList : singleWorksheet ? [singleWorksheet] : []), [worksheetList, singleWorksheet]);
  // the sheets of earlier lessons (pastWorksheets): their pages stay on the board, so a page „Tööleht: …” finds its sheet
  // among them too — they never take over the board, only this lesson's newest sheet does
  const allSheets = useMemo(() => {
    if (!pastWorksheets?.length) return sheets;
    const ids = new Set(sheets.map((sheet) => sheet.id));
    return [...sheets, ...pastWorksheets.filter((sheet) => !ids.has(sheet.id))];
  }, [sheets, pastWorksheets]);
  // a sheet placed before the phase was part of its title keeps its old page „Tööleht: <title>” — only the newest of the
  // sheets sharing that title, so the others get a page of their own instead of an empty duplicate
  const sheetPageOf = useCallback((sheet) => {
    if (!sheet) return null;
    const own = pages.find((page) => page.title === worksheetPageTitle(sheet.title));
    if (own || !sheet.legacyTitle || sheet.legacyTitle === sheet.title) return own || null;
    const heir = allSheets.find((item) => item.legacyTitle === sheet.legacyTitle && !pages.some((page) => page.title === worksheetPageTitle(item.title)));
    return heir?.id === sheet.id ? pages.find((page) => page.title === worksheetPageTitle(sheet.legacyTitle)) || null : null;
  }, [pages, allSheets]);
  const sheetPageIds = useMemo(() => new Set(allSheets.map(sheetPageOf).filter(Boolean).map((page) => page.id)), [allSheets, sheetPageOf]);
  // page id → sheet id (only for `sheetTabs`)
  const sheetOfPage = useMemo(() => (sheetTabs ? new Map(allSheets.map((sheet) => [sheetPageOf(sheet)?.id, sheet.id]).filter(([id]) => id)) : null), [sheetTabs, allSheets, sheetPageOf]);
  // the newest sheet takes over the board when it opens; the page on screen decides which sheet lies under the drawing
  const worksheet = sheets[0] || null;
  const worksheetPage = sheetPageOf(worksheet);
  const activeSheet = allSheets.find((sheet) => sheetPageOf(sheet)?.id === pageId) || null;
  const onWorksheet = Boolean(activeSheet);
  // a worksheet page without its sheet (only on the student's own board, `sheetPageFallback`): say why, never „Tühi tahvel”
  const lostSheet = !onWorksheet && sheetPageFallback && pageId && isWorksheetPage({ id: pageId, title: pageTitle }) ? sheetPageFallback({ id: pageId, title: pageTitle }) : null;
  // on a phone the worksheet is read as a one-column page (owner 2026-10-20: the A4 sheet shrunk to a third could not be
  // read or moved); „Tahvlivaade” brings back the board with the teacher's drawings
  const narrow = useNarrowScreen();
  const tablet = useNarrowScreen(TABLET);
  const [viewChoice, setViewChoice] = useState('');
  const boardView = viewChoice === 'board';
  const reading = onWorksheet && (viewChoice === 'reading' || (narrow && !boardView));
  // „Vali ja täida” on a worksheet page: the sheet is answered through the drawing layer (see `pointerFor`)
  const filling = onWorksheet && tool === POINTER_TOOL;
  // the student who follows the teacher onto a worksheet page fills it in: one finger moves the sheet and taps the
  // answer fields instead of drawing over them (a pen left on from the board page did that on tablets)
  useEffect(() => { if (onWorksheet && !staff) setTool(POINTER_TOOL); }, [pageId, onWorksheet, staff, setTool]);
  // the sheet's height bounds how far the board pans down. The stage is rendered in two layouts, so the underlay may
  // be a new element (a reconnect, the layout switching on a tablet): the observer follows the element itself, else
  // the old height stayed and the student could not scroll past it (owner 2026-10-11, Monika on an iPad)
  const [underlayNode, setUnderlayNode] = useState(null);
  const [underlayHeight, setUnderlayHeight] = useState(1000);
  useEffect(() => {
    const node = underlayNode;
    if (!node) return undefined;
    const measure = () => { if (node.offsetHeight > 0) setUnderlayHeight(Math.max(400, Math.ceil(node.offsetHeight))); };
    measure();
    if (!globalThis.ResizeObserver) return undefined;
    const observer = new globalThis.ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [underlayNode]);
  const bounds = useMemo(() => pageBounds(elements, 40, onWorksheet ? { w: WORKSHEET_WIDTH, h: underlayHeight + 40 } : undefined), [elements, onWorksheet, underlayHeight]);
  const screenSize = () => { const rect = svgRef.current?.getBoundingClientRect(); return [rect?.width || 0, rect?.height || 0]; };
  // every pan and zoom keeps part of the sheet on screen
  // the user's own pan or zoom; until then a worksheet page keeps fitting its width when the screen changes size
  const userMoved = useRef(false);
  const moveView = (update) => { userMoved.current = true; if (followView && here.view) onFollowBreak?.(); setView((current) => clampView(typeof update === 'function' ? update(current) : update, bounds, ...screenSize())); };
  // a worksheet fits by the sheet itself, not by drawings far beside it (owner 2026-10-10: the sheet was tiny for the student)
  const sheetFit = (width) => fitSheet({ x1: 0, y1: 0, x2: WORKSHEET_WIDTH, y2: bounds.y2 }, width, { insetRight });
  const fail = (message) => (nextError) => setError(nextError?.message || message);
  // an answer typed into a gap of the teacher's text (blankFill.js): only that gap is written, not the teacher's text,
  // and it is no step of „Võta tagasi”
  const saveFill = (element) => (gap, value) => service.update(studentId, pageId, element, fillPatch(gap, value), user)
    .catch(fail('Vastust ei saanud salvestada.'));
  const local = (event) => {
    const rect = svgRef.current.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const drawBounds = growBounds(bounds);
  const canEdit = (element) => staff || !teacherMaterial(element);
  const selectedElements = elements.filter((element) => selected.includes(element.id) && movable(element) && canEdit(element));
  const pageKeyName = pageId || 'board';
  const paper = backgroundOf(backgrounds, pageKeyName);
  const chooseBackground = (key) => {
    setBackgrounds((current) => ({ ...current, [pageKeyName]: key }));
    service.setBackground?.(studentId, pageKeyName, key, user).catch(fail('Tausta ei saanud muuta.'));
  };
  const preset = SIZES[size] || SIZES.M;
  // a shape from a drag: rectangles and ellipses as before, arrows of every kind from arrows.js
  const shapeOf = (start, end) => (ARROW_TOOLS[tool] ? arrowFromDrag(tool, start, end) : { shape: tool, ...shapeFromDrag(tool, start, end) });
  const shapeWidth = Math.max(1, Math.round(width * 0.75));

  // ── own-action history (undo/redo) ─────────────────────────────
  const record = useCallback((entry) => setHistory((current) => ({ undo: [...current.undo, entry].slice(-HISTORY_LIMIT), redo: [] })), []);
  const choosePage = (next) => { setPageId(next); setHistory({ undo: [], redo: [] }); setEditing(null); setSelected([]); created.current.clear(); };
  const add = useCallback((input, message) => {
    const data = staff ? { ...input, byStaff: true } : input;
    return service.add(studentId, pageId, data, user)
    .then((id) => { record({ op: 'add', id, data }); return id; })
    .catch((nextError) => { setError(nextError?.message || message); return null; });
  }, [pageId, record, service, staff, studentId, user]);
  // A new element at once (tahvel audit 2026-12-20, T1): it is on the board and its editor opens before the server has
  // answered — the letters typed meanwhile go into the text, not to the board's keys. The write runs in the background;
  // a service with its own ids (Firestore: `newElementId`) keeps the id, any other gets a local one that is swapped for
  // the server's when it answers (the open editor and what was typed stay). A refused write takes the element away and
  // says so. → { id, done: Promise<id | null> }
  const addNow = (input, message) => {
    const data = staff ? { ...input, byStaff: true } : input;
    const own = typeof service.newElementId === 'function' ? service.newElementId(studentId, pageId) : '';
    sessionSeq.current += 1;
    const id = own || `local-${Date.now().toString(36)}-${sessionSeq.current}`;
    setPending((list) => [...list, { key: pageKey, element: { id, ...data, revision: 1 } }]);
    const done = (own ? service.add(studentId, pageId, data, user, { id: own }) : service.add(studentId, pageId, data, user))
      .then((saved) => {
        const finalId = saved || id;
        record({ op: 'add', id: finalId, data });
        if (finalId !== id) setEditing((current) => (current?.id === id ? { ...current, id: finalId } : current));
        return finalId;
      })
      .catch((nextError) => {
        setError(nextError?.message || message);
        setEditing((current) => (current?.id === id ? null : current));
        return null;
      })
      .finally(() => setPending((list) => list.filter((item) => item.element.id !== id)));
    created.current.set(id, done);
    return { id, done };
  };
  // the element with its id on the server (a new one may still be on its way); null when it was never created
  const settled = (element) => {
    const waiting = created.current.get(element.id);
    return waiting ? waiting.then((id) => (id ? { ...element, id } : null)) : Promise.resolve(element);
  };
  const update = (element, patch, message) => {
    const before = Object.fromEntries(Object.keys(patch).map((key) => [key, element[key]]));
    return service.update(studentId, pageId, element, patch, user)
      .then(() => record({ op: 'update', id: element.id, before, after: patch }))
      .catch(fail(message));
  };
  // an element is removed once: a second tap of the eraser before the board updates would delete a document that is
  // already gone, and the rules answer that with „insufficient permissions” (clientErrors 2026-12-04)
  const erasing = useRef(new Set());
  const eraseOnce = (element) => {
    if (erasing.current.has(element.id)) return null;
    erasing.current.add(element.id);
    return service.remove(studentId, pageId, element.id).finally(() => erasing.current.delete(element.id));
  };
  const erase = (element) => {
    const removing = eraseOnce(element);
    if (!removing) return Promise.resolve();
    return removing.then(() => record({ op: 'remove', id: element.id, data: plain(element) })).catch(fail('Elementi ei saanud kustutada.'));
  };
  // several elements at once (move, resize, delete, copy) are one step for „Võta tagasi”
  const changeMany = (pairs, message) => Promise.all(pairs.map(({ element, patch }) => service.update(studentId, pageId, element, patch, user)))
    .then(() => record({ op: 'batch', entries: pairs.map(({ element, patch }) => ({ op: 'update', id: element.id, before: Object.fromEntries(Object.keys(patch).map((key) => [key, element[key]])), after: patch })) }))
    .catch(fail(message));
  const eraseMany = (all) => {
    const list = all.filter((element) => !erasing.current.has(element.id));
    return Promise.all(list.map(eraseOnce))
      .then(() => record({ op: 'batch', entries: list.map((element) => ({ op: 'remove', id: element.id, data: plain(element) })) }))
      .catch(fail('Elementi ei saanud kustutada.'));
  };
  const addMany = (list) => {
    const marked = list.map((data) => (staff ? { ...data, byStaff: true } : data));
    return Promise.all(marked.map((data) => service.add(studentId, pageId, data, user)))
      .then((ids) => { record({ op: 'batch', entries: ids.map((id, index) => ({ op: 'add', id, data: marked[index] })) }); setSelected(ids); return ids; })
      .catch(fail('Kopeerimine ebaõnnestus.'));
  };

  // apply an entry backwards (undo) or forwards (redo); returns the entry with its current element id
  const apply = useCallback(async (first, backwards) => {
    const one = async (entry) => {
      if (entry.op === 'batch') {
        const list = backwards ? [...entry.entries].reverse() : entry.entries;
        const done = [];
        for (const item of list) done.push(await one(item));
        return { ...entry, entries: backwards ? done.reverse() : done };
      }
      const removeIt = (entry.op === 'add') === backwards;
      if (entry.op === 'update') {
        const element = byId.get(entry.id);
        if (!element) throw new Error('Element on vahepeal kustutatud.');
        await service.update(studentId, pageId, element, backwards ? entry.before : entry.after, user);
        return entry;
      }
      if (removeIt) { await service.remove(studentId, pageId, entry.id); return entry; }
      const id = await service.add(studentId, pageId, entry.data, user);
      return { ...entry, id };
    };
    return one(first);
  }, [byId, pageId, service, studentId, user]);
  const undo = useCallback(() => {
    const entry = history.undo.at(-1);
    if (!entry) return;
    setHistory((current) => ({ undo: current.undo.slice(0, -1), redo: current.redo }));
    apply(entry, true).then((next) => setHistory((current) => ({ undo: current.undo, redo: [...current.redo, next] })))
      .catch((nextError) => setError(nextError?.message || 'Tagasivõtmine ebaõnnestus.'));
  }, [apply, history.undo]);
  const redo = useCallback(() => {
    const entry = history.redo.at(-1);
    if (!entry) return;
    setHistory((current) => ({ undo: current.undo, redo: current.redo.slice(0, -1) }));
    apply(entry, false).then((next) => setHistory((current) => ({ undo: [...current.undo, next], redo: current.redo })))
      .catch((nextError) => setError(nextError?.message || 'Uuesti tegemine ebaõnnestus.'));
  }, [apply, history.redo]);
  const canUndo = history.undo.length > 0;
  const canRedo = history.redo.length > 0;
  useEffect(() => { onHistoryChange?.({ canUndo, canRedo }); }, [canUndo, canRedo, onHistoryChange]);

  // A material (image or PDF) placed in the middle of the visible board, scaled to fit about two thirds of it.
  const insertFile = useCallback(async ({ url, name = '', kind = 'image', width: naturalW = 1000, height: naturalH = 1400, storagePath = '' }) => {
    if (!staff && kind !== 'image') throw new Error('Materjali saab tahvlile lisada õpetaja.');
    const rect = svgRef.current?.getBoundingClientRect();
    const box = { w: rect?.width || 900, h: rect?.height || 600 };
    const fitScale = Math.min((box.w * 0.66) / view.scale / naturalW, (box.h * 0.9) / view.scale / naturalH, 1.5);
    const w = Math.round(naturalW * fitScale);
    const h = Math.round(naturalH * fitScale);
    const center = screenToWorld({ x: box.w / 2, y: box.h / 2 }, view);
    const data = { type: kind === 'pdf' ? 'pdf' : 'image', x: Math.round(center.x - w / 2), y: Math.round(center.y - h / 2), w, h, url, locked: false, ...(storagePath ? { storagePath } : {}), ...(kind === 'pdf' ? { name: String(name).slice(0, 300) } : {}), ...(staff ? {} : { byStudent: true }) };
    return add(data, 'Materjali ei saanud tahvlile lisada.');
  }, [add, staff, view]);
  // „Selgita kõigile” (group room Abiline, 2026-12-21): a sticky note in the upper left of what is on screen (a note, so
  // it reads as the teacher's remark over the sheet and is moved away like any other note)
  const insertNote = useCallback(async (text, { color = NOTE_COLORS[2] } = {}) => {
    const value = String(text || '').trim();
    if (!value) return null;
    const rect = svgRef.current?.getBoundingClientRect();
    const box = { w: rect?.width || 900, h: rect?.height || 600 };
    const at = screenToWorld({ x: Math.max(16, box.w * 0.04), y: Math.max(16, box.h * 0.1) }, view);
    const w = Math.round(Math.min(320, Math.max(220, box.w * 0.3) / view.scale));
    return add({ type: 'note', x: Math.round(at.x), y: Math.round(at.y), ...noteBox({ w, h: 44 }, value), text: value, color }, 'Märget ei saanud tahvlile lisada.');
  }, [add, view]);
  const newPage = useCallback(async (title) => {
    const id = await service.addPage(studentId, title || newPageTitle || `Leht ${pages.length + 1}`, pages.length + 1, user);
    choosePage(id);
    return id;
  }, [newPageTitle, pages.length, service, studentId, user]);
  // a newly opened worksheet takes over the board for both: the teacher creates its page once, everyone switches to it
  const [wantWorksheet, setWantWorksheet] = useState('');
  const creatingWorksheet = useRef('');
  useEffect(() => { if (worksheet?.id) setWantWorksheet(worksheet.id); }, [worksheet?.id]);
  useEffect(() => {
    if (!wantWorksheet || !worksheet || wantWorksheet !== worksheet.id) return;
    if (worksheetPage) {
      setWantWorksheet('');
      if (pageId !== worksheetPage.id) choosePage(worksheetPage.id);
      setTool(POINTER_TOOL);
      return;
    }
    if (staff && creatingWorksheet.current !== worksheet.id) {
      creatingWorksheet.current = worksheet.id;
      (service.addWorksheetPage || service.addPage).call(service, studentId, worksheetPageTitle(worksheet.title), pages.length + 1, user).catch(fail('Töölehe lehte ei saanud luua.'));
    }
  }, [wantWorksheet, worksheet, worksheetPage, staff]); // eslint-disable-line react-hooks/exhaustive-deps
  // a worksheet page opens with its width on screen, from the top
  const fittedWorksheet = useRef('');
  useEffect(() => {
    if (!onWorksheet || fittedWorksheet.current === pageId) return;
    const [width] = screenSize();
    if (!width) return;
    fittedWorksheet.current = pageId;
    userMoved.current = false;
    setView(sheetFit(width));
  }, [onWorksheet, pageId]); // eslint-disable-line react-hooks/exhaustive-deps
  // the room's layout settles after the board mounts (videos, side panel, full screen): refit the sheet to the new width
  useEffect(() => {
    const node = svgRef.current;
    if (!onWorksheet || !node || !globalThis.ResizeObserver) return undefined;
    let last = 0;
    const observer = new globalThis.ResizeObserver(() => {
      const width = Math.round(node.getBoundingClientRect().width || 0);
      if (!width || width === last) return;
      last = width;
      if (userMoved.current && fittedWorksheet.current === pageId) {
        setView((current) => keepSheetInside(current, WORKSHEET_WIDTH, width, { insetRight }));
        return;
      }
      fittedWorksheet.current = pageId;
      setView(sheetFit(width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [onWorksheet, pageId]); // eslint-disable-line react-hooks/exhaustive-deps
  // the video tiles shown or hidden: the sheet takes the free width again (unless the user has moved it himself)
  useEffect(() => {
    if (!onWorksheet || userMoved.current) return;
    const [width] = screenSize();
    if (width) setView(sheetFit(width));
  }, [insetRight]); // eslint-disable-line react-hooks/exhaustive-deps
  // a worksheet is read and filled in: the colour panel does not cover it (it opens again from the dock)
  useEffect(() => { if (onWorksheet) setStylesOpen(false); }, [onWorksheet, pageId]);
  // the teacher leads the view: the visible part of the board goes to the student while it changes
  useEffect(() => {
    if (!push) return;
    if (!presenting) return;
    const [width, height] = screenSize();
    const rect = viewRect(view, width, height);
    if (rect) push('view', viewMessage(livePage, rect));
  }, [push, presenting, view, livePage]);
  const wasPresenting = useRef(false);
  useEffect(() => {
    if (wasPresenting.current && !presenting) push?.('view', viewMessage(livePage, null), { now: true });
    wasPresenting.current = presenting;
  }, [presenting, push, livePage]);
  // the student following the teacher's view sees the same part (a worksheet: the same width, from the same line)
  useEffect(() => {
    if (!followView || !here.view) return;
    const [width, height] = screenSize();
    // a worksheet: the student's own screen width fits the whole sheet; only the line (top) follows the teacher — his
    // rectangle carried the teacher's zoom and side shift, a phone then saw the sheet cut on both sides (owner 2026-12-14)
    if (onWorksheet) {
      const own = sheetFit(width);
      const next = { ...own, y: 16 - here.view.y1 * own.scale };
      userMoved.current = true; setView(next);
      return;
    }
    const next = fitRect(here.view, width, height);
    if (next) { userMoved.current = true; setView(next); }
  }, [followView, here.view, onWorksheet]);
  // the stage's height for the worksheet scrollbar
  const [stageHeight, setStageHeight] = useState(0);
  useEffect(() => {
    const node = svgRef.current;
    if (!onWorksheet || !node) return undefined;
    const measure = () => setStageHeight(Math.round(node.getBoundingClientRect().height || 0));
    measure();
    if (!globalThis.ResizeObserver) return undefined;
    const observer = new globalThis.ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [onWorksheet, pageId]);
  const scrollDrag = useRef(null);
  const scrollTo = (scrolled) => { userMoved.current = true; setView((current) => scrollView(current, bounds, stageHeight, scrolled)); };
  // the pointer disappears for the student when the teacher puts it away
  useEffect(() => { if (tool !== 'laser') onPointer?.(null); }, [onPointer, tool]);

  // opens a worksheet of the lesson (the newest one without an id); its page is created when it does not exist yet
  const openWorksheet = useCallback((sheetId = '') => {
    const target = allSheets.find((sheet) => sheet.id === sheetId) || worksheet;
    if (!target) return;
    const page = sheetPageOf(target);
    if (page) { choosePage(page.id); setTool(POINTER_TOOL); return; }
    if (target.id === worksheet?.id) { setWantWorksheet(target.id); return; }
    if (staff) (service.addWorksheetPage || service.addPage).call(service, studentId, worksheetPageTitle(target.title), pages.length + 1, user).then((id) => { choosePage(id); setTool(POINTER_TOOL); }).catch(fail('Töölehe lehte ei saanud luua.'));
  }, [allSheets, worksheet, sheetPageOf, staff, service, studentId, pages.length, user, setTool]);
  useImperativeHandle(controllerRef, () => ({ undo, redo, insertFile, insertNote, newPage, selectPage: choosePage, openWorksheet, selectedText: () => selectionText(selected.map((id) => byId.get(id))) }), [insertFile, insertNote, newPage, openWorksheet, redo, undo, selected, byId]);

  // rename a lesson page: double click its tab or „Nimeta ümber” in the ⋯ menu next to the open page
  const [renaming, setRenaming] = useState(null);
  // the ⋯ menu of the open page: rename; staff also delete it and give it to the student as homework
  const [pageMenu, setPageMenu] = useState(null);
  useEffect(() => {
    if (!pageMenu) return undefined;
    const close = (event) => { if (event.type === 'keydown' ? event.key === 'Escape' : !event.target.closest?.('.sb-page-menu, .sb-page-more')) setPageMenu(null); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [pageMenu]);
  useEffect(() => { setPageMenu(null); }, [pageId]);
  // the ⋯ button sits right after the open page's tab; a right click on any page tab opens the same menu for that page
  const openPageMenu = (event, id = pageId) => {
    if (pageMenu?.id === id && event.type !== 'contextmenu') { setPageMenu(null); return; }
    const rect = event.currentTarget.getBoundingClientRect();
    setPageMenu({ id, x: Math.max(8, Math.min(rect.left, (globalThis.innerWidth || 1200) - 228)), y: rect.bottom + 6 });
  };
  const deletePage = async (page) => {
    setPageMenu(null);
    if (!(await askConfirm(`Kustuta leht „${page.title || 'Leht'}” koos kõigega, mis sellel on?`))) return;
    if (page.id === pageId) choosePage(null);
    service.deletePage(studentId, page.id).catch(fail('Lehte ei saanud kustutada.'));
  };
  const saveRename = () => {
    const current = renaming;
    setRenaming(null);
    const page = pages.find((item) => item.id === current?.id);
    if (!page || !current.title.trim() || current.title.trim() === page.title) return;
    service.renamePage(studentId, page.id, current.title, user).catch(fail('Lehte ei saanud ümber nimetada.'));
  };
  const menuPage = pages.find((item) => item.id === pageMenu?.id) || null;
  const visiblePages = sheetOfPage ? pages.filter((page) => page.id === pageId || !sheetTabs.hidden?.has(sheetOfPage.get(page.id))) : pages;
  const openTab = (page) => { choosePage(page.id); if (sheetPageIds.has(page.id)) setTool(POINTER_TOOL); };
  // one page's tab (BoardPageTabs lays them out: lesson chips, scrolling, „Lehed ▾”): rename, × and „…” stay here
  const renderTab = (page, { label, className: tabClass }) => (renaming?.id === page.id
    ? <input className="sb-page-rename" aria-label="Lehe nimi" autoFocus maxLength={200} value={renaming.title}
      onChange={(event) => setRenaming({ ...renaming, title: event.target.value })} onBlur={saveRename}
      onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); if (event.key === 'Escape') setRenaming(null); }} />
    : <>
      <button type="button" role="tab" aria-selected={pageId === page.id} aria-label={page.title || 'Leht'} className={`${tabClass}${sheetPageIds.has(page.id) ? ' is-worksheet' : ''}`} title={`${page.title || 'Leht'}\nTopeltklõps: nimeta ümber · paremklõps: lehe toimingud`} onClick={() => openTab(page)} onDoubleClick={() => setRenaming({ id: page.id, title: page.title || '' })} onContextMenu={(event) => { event.preventDefault(); openPageMenu(event, page.id); }}>{sheetPageIds.has(page.id) && !tabClass.includes('chip') ? <ClipboardList size={13} aria-hidden="true" /> : null}<span className="sb-tab__label">{label}</span></button>
      {sheetOfPage && sheetTabs.closable?.has(sheetOfPage.get(page.id)) ? <button type="button" className="sb-page-close" aria-label={`Sulge „${page.title || 'Leht'}”`} title="Sulge (jääb „Varasemad tunnid” alla)" onClick={() => { if (pageId === page.id) choosePage(null); sheetTabs.onClose?.(sheetOfPage.get(page.id)); }}><X size={13} aria-hidden="true" /></button> : null}
      {pageId === page.id && !renaming ? <button type="button" className="sb-page-tool sb-page-more" aria-label="Lehe toimingud" title={`Lehe „${page.title || 'Leht'}” toimingud`} aria-haspopup="menu" aria-expanded={pageMenu?.id === page.id} onClick={(event) => openPageMenu(event, page.id)}><MoreHorizontal size={16} /></button> : null}
    </>);
  const pageTabs = (className) => <BoardPageTabs className={className} pages={visiblePages} pageId={pageId} onBoard={() => choosePage(null)} onChoose={openTab} renderTab={renderTab}
    insetRight={className === 'sb-room-pages' ? insetRight : 0}
    compact={className === 'sb-room-pages' && compactTabs}
    trailing={<span className="sb-tabbar__end">
      {menuPage ? createPortal(<div className="sb-page-menu" role="menu" aria-label={`Leht „${menuPage.title || 'Leht'}”`} style={{ left: pageMenu.x, top: pageMenu.y }}>
        <p className="sb-page-menu__title">{menuPage.title || 'Leht'}</p>
        <button type="button" role="menuitem" onClick={() => { setPageMenu(null); setRenaming({ id: menuPage.id, title: menuPage.title || '' }); }}>Nimeta ümber</button>
        {onAssignPage ? <button type="button" role="menuitem" onClick={() => { setPageMenu(null); onAssignPage({ id: menuPage.id, title: menuPage.title || 'Tahvlileht' }); }}>Määra õpilasele õppimiseks</button> : null}
        {staff && service.deletePage && menuPage.status !== 'completed' ? <button type="button" role="menuitem" className="is-danger" onClick={() => deletePage(menuPage)}>Kustuta leht</button> : null}
        {staff && menuPage.status === 'completed' ? <p className="sb-page-menu__note">Lõpetatud tunni lehte ei saa kustutada.</p> : null}
      </div>, document.body) : null}
      {room ? readingToggle || boardToggle : null}
      {sheetOfPage && sheetTabs.extra ? sheetTabs.extra(new Set(sheetOfPage.values())) : null}
      <button type="button" className="sb-page-tool sb-room-newpage" aria-label="Uus leht" title="Uus leht" onClick={() => newPage().catch(fail('Uut lehte ei saanud luua.'))}><FilePlus2 size={15} /></button>
      <span className={ready ? 'sb-sync is-ready' : 'sb-sync'}>{ready ? 'Sünkroonitud' : 'Ühendan…'}</span>
    </span>} />;

  // while a text is open for editing, the font, size and colour buttons change that text
  const editingText = () => { const element = byId.get(editing?.id); return element?.type === 'text' ? element : null; };
  // the whole open text: its own colour / size / font, and single runs lose theirs of that kind
  const restyle = (patch) => {
    const element = editingText();
    if (!element) return;
    const keys = { color: 'c', fontSize: 's', fontFamily: 'f' };
    Object.keys(patch).forEach((key) => { if (keys[key]) richRef.current?.clear(keys[key]); });
    const next = { ...element, ...patch };
    const spans = richRef.current?.spans() || draftRef.current.spans || spansOf(element);
    const change = { ...patch, ...textBoxOf(next, draftRef.current.text ?? element.text), ...(element.spans?.length || spans.length > 1 ? textPatch(element, spans) : {}) };
    settled(element).then((target) => (target ? update(target, change, 'Teksti ei saanud muuta.') : null));
  };
  // a part of the open text is selected: the style goes to that part only
  const styleSelection = (patch) => {
    const editor = richRef.current;
    if (!editingText() || !editor?.selection()) return false;
    editor.style(patch);
    return true;
  };
  // colour and line width of the selected drawings (tool „Vali”): arrows, shapes, lines, texts
  const restyleSelected = (patch) => {
    const pairs = selectedElements.flatMap((element) => {
      const next = {};
      if (patch.color && (element.type === 'shape' || element.type === 'text' || (element.type === 'stroke' && !isMarker(element)))) next.color = patch.color;
      if (patch.strokeWidth && (element.type === 'shape' || (element.type === 'stroke' && !isMarker(element)))) next.strokeWidth = element.type === 'shape' ? Math.max(1, Math.round(patch.strokeWidth * 0.75)) : patch.strokeWidth;
      return Object.keys(next).length && Object.entries(next).some(([key, value]) => element[key] !== value) ? [{ element, patch: next }] : [];
    });
    if (pairs.length) changeMany(pairs, 'Stiili ei saanud muuta.');
  };
  const widthTimer = useRef(0);
  const pickWidth = (value) => {
    setWidth(value); setSize('');
    globalThis.clearTimeout(widthTimer.current);
    if (tool === 'select' && selectedElements.length) widthTimer.current = globalThis.setTimeout(() => restyleSelected({ strokeWidth: value }), 350);
  };
  const pickSize = (key) => {
    setSize(key); setWidth(SIZES[key].pen);
    if (styleSelection({ s: SIZES[key].font })) return;
    restyle({ fontSize: SIZES[key].font });
    if (!editing && tool === 'select') restyleSelected({ strokeWidth: SIZES[key].pen });
  };
  const pickFont = (key) => { setFont(key); if (!styleSelection({ f: key })) restyle({ fontFamily: key }); };
  // open a text, a note, a callout or a bookmark for writing; `at` (a click or double click on the shown text) puts
  // the caret where it was clicked (tahvel audit T3), else at the end
  const openSession = (value) => {
    sessionSeq.current += 1;
    draftRef.current = { text: value.text || '', spans: value.spans };
    setEditing({ ...value, session: sessionSeq.current });
  };
  const caretAt = (element, at) => {
    if (!at || fillable(element) || !element.text) return null;
    const hosts = svgRef.current?.querySelectorAll?.('.sb-text, .sb-note, .sb-callout__text') || [];
    const host = [...hosts].find((node) => node.dataset.elementId === element.id);
    return host ? caretOffsetAt(host, at.clientX, at.clientY) : null;
  };
  const openEditor = (element, at = null) => {
    if (!element) return;
    if (isRuleBookmark(element)) { openRuleCard(element); return; }
    if (isBookmark(element)) { openBookmark({ element }); return; }
    const caret = caretAt(element, at);
    openSession({ id: element.id, text: element.text || '', ...(element.type === 'text' ? { spans: spansOf(element) } : {}), ...(Number.isFinite(caret) ? { caret } : {}) });
  };
  const editableText = (element) => element && (element.type === 'text' || element.type === 'note' || (element.type === 'shape' && element.shape === 'callout'));

  // While a drawing gesture runs, the browser must not select the page's text (owner 2026-11-04: dragging a pen or an
  // arrow painted the worksheet and the page blue). Typing is untouched: answer fields and text editors are not drawing.
  const selectionBlock = useRef(null);
  const releaseSelection = () => { selectionBlock.current?.(); selectionBlock.current = null; setGrabbing(false); };
  // The block lives only as long as the press (2026-11-05: students could not type into the sheet's answers). The press
  // used to end only through the drawing layer's own pointerup; a release it never saw (off the board, over the dock or
  // a video window, Safari losing the SVG's pointer capture, the window losing focus) left `sb-drawing` on <html> and
  // `selectstart` cancelled for good — in Safari the inherited `-webkit-user-select: none` makes every answer field
  // untypeable. Now any release anywhere, a lost window focus or a field taking the focus ends it, and a field is never
  // blocked while it lasts.
  const blockSelection = () => {
    const doc = globalThis.document;
    if (selectionBlock.current || !doc) return;
    const active = doc.activeElement;
    const typing = isTextField(active);
    const current = globalThis.getSelection?.();
    if (current && !current.isCollapsed && !typing) current.removeAllRanges();
    const stop = (event) => { if (!isTextField(event.target)) event.preventDefault(); };
    const end = () => releaseSelection();
    const focusIn = (event) => { if (isTextField(event.target)) releaseSelection(); };
    const win = doc.defaultView || globalThis;
    doc.addEventListener('selectstart', stop);
    // after the board's own pointerup (bubbling, a later tick): its `up` still runs with the block on
    const ends = ['pointerup', 'pointercancel', 'mouseup', 'touchend', 'touchcancel'];
    const later = () => globalThis.setTimeout(end, 0);
    ends.forEach((type) => win.addEventListener?.(type, later, true));
    win.addEventListener?.('blur', end);
    doc.addEventListener('focusin', focusIn);
    doc.documentElement.classList.add('sb-drawing');
    selectionBlock.current = () => {
      doc.removeEventListener('selectstart', stop);
      ends.forEach((type) => win.removeEventListener?.(type, later, true));
      win.removeEventListener?.('blur', end);
      doc.removeEventListener('focusin', focusIn);
      doc.documentElement.classList.remove('sb-drawing');
    };
  };
  useEffect(() => () => releaseSelection(), []);

  const down = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    setError('');
    setShapesOpen(false);
    setCtxMenu(null);
    commitNudgeRef.current?.();
    const screen = local(event);
    const raw = screenToWorld(screen, view);
    // drawing may go past the edge of the sheet: the sheet grows to hold it
    const world = clampPoint(raw, drawBounds);
    const target = byId.get(event.target?.closest?.('[data-element-id]')?.dataset?.elementId);
    if (tool === 'laser') { onPointer?.({ x: Math.round(world.x), y: Math.round(world.y) }); return; }
    if (tool === 'hand' || spaceHeld) {
      gesture.current = { kind: 'pan', start: screen, view };
    } else if (tool === 'eraser') {
      if (target?.locked) { setError('Õpetaja materjal on lukus ja seda ei saa kustutada.'); return; }
      if (!staff && teacherMaterial(target)) { setError('Õpetaja lisatud osa saab kustutada ainult õpetaja.'); return; }
      if (target) erase(target);
      return;
    } else if (tool === 'select') {
      const handle = event.target?.dataset?.handle;
      if (handle?.startsWith('g-') && selectedElements.length > 1) {
        // a handle of the group's frame: everything selected scales with it (selection.js)
        gesture.current = { kind: 'group', handle: handle.slice(2), from: unionBounds(selectedElements), list: selectedElements, start: raw };
      } else if (handle && selectedElements.length === 1 && ['start', 'end', 'bend'].includes(handle)) {
        gesture.current = { kind: 'endpoint', which: handle, element: selectedElements[0] };
      } else if (handle && selectedElements.length === 1) {
        gesture.current = { kind: 'resize', element: selectedElements[0], start: raw };
      } else if (movable(target) && canEdit(target)) {
        const has = selected.includes(target.id);
        const ids = event.shiftKey ? (has ? selected.filter((id) => id !== target.id) : [...selected, target.id]) : (has ? selected : [target.id]);
        setSelected(ids);
        // Alt (Option) while dragging: the copies move, the originals stay (tahvel audit S4)
        gesture.current = { kind: 'move', ids, start: raw, dx: 0, dy: 0, copy: event.altKey };
      } else if (filling) {
        // on a worksheet the empty place is the sheet (its clicks never reach the layer): nothing to frame there
        if (!event.shiftKey) setSelected([]);
        return;
      } else {
        // empty place (or the teacher's material for a student): drag a frame to select several
        gesture.current = { kind: 'marquee', start: raw, add: event.shiftKey };
      }
    } else if (tool === 'pen' || tool === 'marker') {
      const style = tool === 'marker' ? { color: markerColor(marker), strokeWidth: markerWidth(width) } : { color, strokeWidth: width };
      const first = streamlinePoint(null, world);
      gesture.current = { kind: 'pen', points: [first], raw: first, style, hold: tool === 'pen', scale: view.scale };
      setDraft({ type: 'stroke', points: [first], ...style });
    } else if (SHAPE_KEYS.includes(tool)) {
      gesture.current = { kind: 'shape', start: world };
    } else if (tool === 'bookmark') {
      const existing = textAt(elements, world);
      if (isBookmark(existing) && canEdit(existing)) { openBookmark({ element: existing }); return; }
      // on a worksheet: the word under the pointer (a second tap or a long press: its whole sentence)
      const word = onWorksheet ? textUnder(event.clientX, event.clientY) : null;
      if (word) {
        const waiting = pendingWord.current;
        if (waiting && Math.hypot(waiting.x - event.clientX, waiting.y - event.clientY) < 16) {
          globalThis.clearTimeout(waiting.timer);
          pendingWord.current = null;
          openAnchored(textUnder(event.clientX, event.clientY, true) || word);
          return;
        }
        const press = { kind: 'anchor', word, x: event.clientX, y: event.clientY, done: false };
        press.timer = globalThis.setTimeout(() => { press.done = true; openAnchored(textUnder(press.x, press.y, true) || word); }, LONG_PRESS);
        gesture.current = press;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        return;
      }
      openBookmark({ x: world.x, y: world.y });
      return;
    } else if (tool === 'note' || tool === 'text') {
      // the editor opens right away: the click must not move the focus back to the page (that closed the new, empty text)
      event.preventDefault();
      const existing = textAt(elements, world);
      if (existing && !staff && teacherMaterial(existing)) { setError('Õpetaja teksti saab muuta ainult õpetaja.'); return; }
      if (existing) { openEditor(existing, event); return; }
      const data = tool === 'note'
        ? { type: 'note', x: world.x, y: world.y, w: 180, h: 140, text: '', color: noteColor }
        : { type: 'text', x: world.x, y: world.y, ...textBox('', preset.font, TEXT_MIN_WIDTH), text: '', color, fontSize: preset.font, ...(font !== 'sans' ? { fontFamily: font } : {}) };
      // the editor opens now, not when the server answers (the first letters used to switch the board's tools)
      const { id } = addNow(data, 'Elementi ei saanud lisada.');
      openSession({ id, text: '', ...(tool === 'text' ? { spans: [] } : {}) });
      setTool('select');
      return;
    }
    if (DRAW_TOOLS.has(tool) || spaceHeld) blockSelection();
    // a board part pressed on a worksheet: the layer takes the pointer until the release (moves, resizes)
    if (filling) setGrabbing(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const move = (event) => {
    if (tool === 'laser') {
      const point = clampPoint(screenToWorld(local(event), view), bounds);
      onPointer?.({ x: Math.round(point.x), y: Math.round(point.y) });
      return;
    }
    const current = gesture.current;
    if (!current) return;
    if (current.kind === 'anchor') {
      // the finger slid: no long press (the word is still taken on release)
      if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > 10) globalThis.clearTimeout(current.timer);
      return;
    }
    const screen = local(event);
    const raw = screenToWorld(screen, view);
    const world = clampPoint(raw, drawBounds);
    if (current.kind === 'pan') {
      moveView({ ...current.view, x: current.view.x + screen.x - current.start.x, y: current.view.y + screen.y - current.start.y });
    } else if (current.kind === 'pen') {
      // smooth pen (ink.js): the hand's tremble is filtered out while drawing; the lifted line is rounded off on save
      const last = current.points[current.points.length - 1];
      if (Math.hypot(world.x - current.raw.x, world.y - current.raw.y) * view.scale < 3 || current.points.length >= 800) return;
      current.raw = { x: world.x, y: world.y };
      current.points = [...current.points, streamlinePoint(last, world)];
      setDraft({ type: 'stroke', points: current.points, ...current.style });
      push?.('d', draftMessage(livePage, { type: 'stroke', points: current.points, ...current.style }));
      // „hold the pen → a clean shape”: a pen held still turns a line, an arrow, a circle or a box into that shape
      if (current.hold) {
        globalThis.clearTimeout(current.timer);
        current.timer = globalThis.setTimeout(() => {
          if (gesture.current !== current) return;
          const found = recognizeShape([...current.points, current.raw]);
          if (!found) return;
          current.kind = 'held';
          current.shape = { type: 'shape', ...found, color: current.style.color, strokeWidth: Math.min(40, Math.max(1, current.style.strokeWidth)) };
          setDraft(current.shape);
          push?.('d', draftMessage(livePage, current.shape));
        }, HOLD_MS);
      }
    } else if (current.kind === 'shape') {
      const shape = { type: 'shape', ...shapeOf(current.start, world), color, strokeWidth: shapeWidth };
      setDraft(shape);
      push?.('d', draftMessage(livePage, shape));
    } else if (current.kind === 'endpoint') {
      current.patch = current.which === 'bend' ? bendPatch(current.element, raw) : endpointPatch(current.element, current.which, world);
      setResizing({ id: current.element.id, patch: current.patch });
    } else if (current.kind === 'move') {
      current.dx = raw.x - current.start.x; current.dy = raw.y - current.start.y;
      // The drag itself never re-renders the board (tahvel audit P2): the moved parts get the class `sb-moving` once,
      // then every frame only changes two CSS variables on the drawing layer (board.css translates them)
      const layer = svgRef.current?.style;
      if (!current.started) {
        current.started = true;
        layer?.setProperty('--sb-dx', '0px'); layer?.setProperty('--sb-dy', '0px');
        setMoving({ ids: new Set(current.ids), dx: 0, dy: 0, copy: current.copy, live: true });
      }
      layer?.setProperty('--sb-dx', `${current.dx}px`);
      layer?.setProperty('--sb-dy', `${current.dy}px`);
      // the other side sees the copies when they are saved, not the originals sliding away
      if (!current.copy) push?.('move', moveMessage(livePage, current.ids, current.dx, current.dy));
    } else if (current.kind === 'group') {
      const to = resizeBox(current.from, current.handle, raw.x - current.start.x, raw.y - current.start.y, { keepRatio: event.shiftKey });
      current.pairs = groupResizePatches(current.list, current.from, to);
      setResizing({ group: new Map(current.pairs.map(({ element, patch }) => [element.id, patch])) });
    } else if (current.kind === 'resize') {
      current.patch = resizePatch(current.element, raw.x - current.start.x, raw.y - current.start.y);
      setResizing({ id: current.element.id, patch: current.patch });
    } else if (current.kind === 'marquee') {
      current.box = frameFrom(current.start, raw);
      setMarquee(current.box);
    }
  };

  const up = (event) => {
    const current = gesture.current;
    gesture.current = null;
    releaseSelection();
    // a pointer the browser no longer tracks (a lost touch) must not stop the line from being saved
    try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch { /* not captured */ }
    setDraft(null);
    if (!current) return;
    // the other side keeps seeing the draft until the saved element has arrived
    const endDraft = () => push?.('d', draftMessage(livePage, null), { now: true });
    const endMove = () => push?.('move', moveMessage(livePage, [], 0, 0), { now: true });
    if (current.kind === 'anchor') {
      globalThis.clearTimeout(current.timer);
      if (current.done) return;
      // a short wait: a second tap on the same place takes the whole sentence
      const waiting = { x: current.x, y: current.y };
      waiting.timer = globalThis.setTimeout(() => { if (pendingWord.current === waiting) pendingWord.current = null; openAnchored(current.word); }, DOUBLE_TAP);
      pendingWord.current = waiting;
      return;
    }
    globalThis.clearTimeout(current.timer);
    if (current.kind === 'pen') {
      // the line ends where the pen lifted (the smoothing lags a little behind the pen)
      const last = current.points[current.points.length - 1];
      const points = current.points.length > 1 && Math.hypot(current.raw.x - last.x, current.raw.y - last.y) > 0.5 ? [...current.points, streamlinePoint(null, current.raw)] : current.points;
      if (points.length > 1) add({ type: 'stroke', points: finishStroke(points, { scale: current.scale }), ...current.style }, 'Joont ei saanud salvestada.').finally(endDraft);
      else endDraft();
    } else if (current.kind === 'held') {
      add(current.shape, 'Kujundit ei saanud salvestada.').finally(endDraft);
    } else if (current.kind === 'shape') {
      const end = clampPoint(screenToWorld(local(event), view), drawBounds);
      const box = shapeOf(current.start, end);
      if (Math.abs(box.w) > 4 || Math.abs(box.h) > 4) {
        if (box.shape === 'callout') {
          // a callout's label is written at once, as a new text
          const { id, done } = addNow({ type: 'shape', ...box, color, strokeWidth: shapeWidth }, 'Kujundit ei saanud salvestada.');
          openSession({ id, text: '' });
          done.finally(endDraft);
        } else add({ type: 'shape', ...box, color, strokeWidth: shapeWidth }, 'Kujundit ei saanud salvestada.').finally(endDraft);
      } else endDraft();
    } else if (current.kind === 'move') {
      const list = current.ids.map((id) => byId.get(id)).filter((element) => element && movable(element) && canEdit(element));
      if (list.length && current.copy && (Math.abs(current.dx) > 1 || Math.abs(current.dy) > 1)) {
        addMany(list.map((element) => ({ ...copyData(element, 0), ...movePatch(element, current.dx, current.dy) }))).finally(() => { setMoving(null); endMove(); });
      } else if (list.length && (Math.abs(current.dx) > 1 || Math.abs(current.dy) > 1)) {
        changeMany(list.map((element) => ({ element, patch: movePatch(element, current.dx, current.dy) })), 'Elementi ei saanud liigutada.').finally(() => { setMoving(null); endMove(); });
      } else { setMoving(null); endMove(); }
    } else if (current.kind === 'group') {
      if (current.pairs?.length) changeMany(current.pairs, 'Suurust ei saanud muuta.').finally(() => setResizing(null));
      else setResizing(null);
    } else if (current.kind === 'resize' || current.kind === 'endpoint') {
      if (current.patch && Object.keys(current.patch).length) changeMany([{ element: current.element, patch: current.patch }], 'Suurust ei saanud muuta.').finally(() => setResizing(null));
      else setResizing(null);
    } else if (current.kind === 'marquee') {
      const box = current.box;
      setMarquee(null);
      if (!box || (box.x2 - box.x1) * view.scale < 4 || (box.y2 - box.y1) * view.scale < 4) { if (!current.add) setSelected([]); return; }
      const ids = elements.filter((element) => movable(element) && canEdit(element) && touchesBox(element, box)).map((element) => element.id);
      setSelected(current.add ? [...new Set([...selected, ...ids])] : ids);
    }
  };

  // ── selection actions and keys ─────────────────────────────────
  const duplicate = () => { if (selectedElements.length) addMany(selectedElements.map((element) => copyData(element))); };
  const deleteSelection = () => {
    const list = selectedElements.filter((element) => element.locked !== true);
    setSelected([]);
    if (list.length) eraseMany(list);
  };
  const copySelection = () => { if (selectedElements.length) clipboard.current = selectedElements.map((element) => copyData(element, 0)); };
  // the right-click menu's „Kleebi”: the copies' top-left corner where the menu was opened
  const pasteHere = (world) => {
    if (!clipboard.current.length) return;
    addMany(world ? pasteAt(clipboard.current, world) : clipboard.current);
    setTool('select');
  };
  const selectAll = () => { setTool('select'); setSelected(selectableIds(elements, canEdit)); };
  // align / distribute the selection (2 or more; distribute 3 or more): one step for „Võta tagasi”
  const arrange = (pairs) => { if (pairs.length) changeMany(pairs, 'Elemente ei saanud joondada.'); };
  // arrow keys: the selection moves at once, the series is saved together after a short pause (one undo step)
  const commitNudge = () => {
    const pending = nudgeRef.current;
    if (!pending) return;
    nudgeRef.current = null;
    globalThis.clearTimeout(pending.timer);
    const endMove = () => { setMoving(null); push?.('move', moveMessage(livePage, [], 0, 0), { now: true }); };
    const list = pending.ids.map((id) => byId.get(id)).filter((element) => element && movable(element) && canEdit(element));
    if (!list.length || (!pending.dx && !pending.dy)) { endMove(); return; }
    changeMany(list.map((element) => ({ element, patch: movePatch(element, pending.dx, pending.dy) })), 'Elementi ei saanud liigutada.').finally(endMove);
  };
  commitNudgeRef.current = commitNudge;
  useEffect(() => () => globalThis.clearTimeout(nudgeRef.current?.timer), []);
  const nudge = (step) => {
    const before = nudgeRef.current || { ids: selectedElements.map((element) => element.id), dx: 0, dy: 0 };
    globalThis.clearTimeout(before.timer);
    const pending = { ids: before.ids, dx: before.dx + step.dx, dy: before.dy + step.dy, timer: globalThis.setTimeout(() => commitNudgeRef.current?.(), 450) };
    nudgeRef.current = pending;
    setMoving({ ids: new Set(pending.ids), dx: pending.dx, dy: pending.dy });
    push?.('move', moveMessage(livePage, pending.ids, pending.dx, pending.dy));
  };
  const onKey = useRef(null);
  onKey.current = (event) => {
    // a letter for a field (or an IME / dead-key composition) is never a board key (tahvel audit T1)
    if (isTypingKey(event)) return;
    if (editing) return;
    const mod = event.ctrlKey || event.metaKey;
    const key = String(event.key || '').toLowerCase();
    const step = nudgeOf(event);
    if (nudgeRef.current && !step && !['shift', 'alt', 'meta', 'control'].includes(key)) commitNudge();
    if (step && selectedElements.length && tool === 'select') { event.preventDefault(); nudge(step); return; }
    if (event.key === ' ') { event.preventDefault(); setSpaceHeld(true); return; }
    // Cmd/Ctrl+A: all the board's parts this user may move — only when the key is meant for the board (nothing else
    // on the page has the focus), else the browser selects the page's text as before
    if (mod && key === 'a') {
      const doc = globalThis.document;
      if (event.target !== doc?.body && !rootRef.current?.contains(event.target)) return;
      event.preventDefault(); setCtxMenu(null); selectAll(); return;
    }
    if (mod && key === 'z') { event.preventDefault(); if (event.shiftKey) redo(); else undo(); return; }
    if (mod && key === 'y') { event.preventDefault(); redo(); return; }
    if (mod && key === 'c' && selectedElements.length) { copySelection(); return; }
    if (mod && key === 'v' && clipboard.current.length) {
      event.preventDefault();
      clipboard.current = clipboard.current.map((data) => ({ ...data, ...movePatch(data, 24, 24) }));
      addMany(clipboard.current);
      setTool('select');
      return;
    }
    if (mod && key === 'd') { event.preventDefault(); duplicate(); return; }
    if ((key === 'delete' || key === 'backspace') && selectedElements.length) { event.preventDefault(); deleteSelection(); return; }
    if (key === 'escape') { if (ctxMenu) { setCtxMenu(null); return; } setSelected([]); setShapesOpen(false); return; }
    if (mod || event.altKey) return;
    const tools = { v: 'select', p: 'pen', m: 'marker', t: 'text', n: 'note', e: 'eraser', h: 'hand' };
    if (tools[key]) { setTool(tools[key]); if (tools[key] !== 'select') setSelected([]); }
  };
  useEffect(() => {
    const down = (event) => onKey.current?.(event);
    const up = (event) => { if (event.key === ' ') setSpaceHeld(false); };
    globalThis.addEventListener?.('keydown', down);
    globalThis.addEventListener?.('keyup', up);
    return () => { globalThis.removeEventListener?.('keydown', down); globalThis.removeEventListener?.('keyup', up); };
  }, []);

  // no preventDefault here: React's wheel listener is passive (the console warned on every wheel, 2026-12-20); the native
  // non-passive listener of the stage below already stops the page from scrolling / zooming
  const wheel = (event) => {
    moveView((current) => wheelView(current, event, local(event)));
  };
  // A trackpad pinch arrives as a wheel event with ctrlKey. React's wheel listener is passive, so its preventDefault
  // does not stop the browser from zooming the whole page (tabs and the video tiles went off screen). A native
  // non-passive listener on the stage stops the page zoom; the board zooms itself through `wheel` as before.
  // a callback ref (React 19 cleanup): the stage is rendered in two layouts, so the listeners follow the element
  // The stage never scrolls itself: the view moves the board. A focused answer field (the iPad keyboard) or the
  // teacher's pointed task made the browser scroll the stage (overflow: hidden still scrolls from code), the sheet then
  // stayed shifted and the student could not reach its top or end (owner 2026-10-19). The scroll is turned into a move
  // of the view; a pointed task (`ws-reveal` from the sheet) is brought into view the same way.
  const moveViewRef = useRef(null);
  moveViewRef.current = moveView;
  const insetRightRef = useRef(0);
  useLayoutEffect(() => { insetRightRef.current = insetRight || 0; }, [insetRight]);
  const stageRef = useCallback((el) => {
    if (!el) return undefined;
    // every wheel on the board moves or zooms the board (wheelView): the browser must not zoom the page, and a sideways
    // two-finger move on a Mac trackpad must not become its back / forward swipe (owner 2026-11-04). The reading page
    // scrolls by itself; text being typed and the bookmark sheet keep their own scrolling.
    const stopPageZoom = (event) => {
      if (event.ctrlKey || event.metaKey) { event.preventDefault(); return; }
      if (el.classList.contains('is-reading')) return;
      if (event.target?.closest?.('textarea, select, .sb-editor, .sb-bookmark, .sb-page-menu')) return;
      event.preventDefault();
    };
    const stopGesture = (event) => event.preventDefault();
    // the answer field being typed in on this board, and the part of the stage the screen (keyboard) leaves for it
    const focusedField = () => {
      const active = globalThis.document?.activeElement;
      return active && active !== el && el.contains(active) && active.matches?.('input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]') ? active : null;
    };
    const visibleArea = () => {
      const box = el.getBoundingClientRect();
      const vv = globalThis.visualViewport;
      if (!vv || !vv.height) return box;
      return { left: Math.max(box.left, vv.offsetLeft), right: Math.min(box.right, vv.offsetLeft + vv.width), top: Math.max(box.top, vv.offsetTop), bottom: Math.min(box.bottom, vv.offsetTop + vv.height) };
    };
    const shiftBy = (dy) => {
      const field = focusedField();
      const shift = focusShift({ dy, field: field?.getBoundingClientRect?.() || null, area: field ? visibleArea() : null });
      if (shift.x || shift.y) moveViewRef.current?.((current) => ({ ...current, x: current.x + shift.x, y: current.y + shift.y }));
    };
    // the browser's own scroll is undone first, then the view moves only as far as the field needs (boardModel focusShift):
    // the browser centred the field, so the sheet jumped sideways (owner 2026-11-04)
    const unscroll = () => {
      const dx = el.scrollLeft;
      const dy = el.scrollTop;
      if (!dx && !dy) return;
      el.scrollLeft = 0;
      el.scrollTop = 0;
      shiftBy(dy);
    };
    // the on-screen keyboard came up (or went away) over a field being typed in
    const keyboard = () => { if (!el.classList.contains('is-reading') && focusedField()) shiftBy(0); };
    const viewport = globalThis.visualViewport;
    const reveal = (event) => {
      if (el.classList.contains('is-reading')) { event.stopPropagation(); event.target?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); return; }
      const target = event.target?.getBoundingClientRect?.();
      const box = el.getBoundingClientRect();
      if (!target || !box.height) return;
      event.stopPropagation();
      // the task's top a fifth from the top of the board, unless it is already well in view
      if (target.top >= box.top + 8 && target.top <= box.top + box.height * 0.6) return;
      const dy = box.top + box.height * 0.2 - target.top;
      moveViewRef.current?.((current) => ({ ...current, y: current.y + dy }));
    };
    // „Näita suurelt” (the teacher's block menu, the learner's sheet following it): the task fills the board
    const zoomToTask = (event) => {
      if (el.classList.contains('is-reading')) { event.stopPropagation(); event.target?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); return; }
      const target = event.target?.getBoundingClientRect?.();
      const box = el.getBoundingClientRect();
      if (!target || !box.width || !box.height) return;
      event.stopPropagation();
      const rel = { left: target.left - box.left, top: target.top - box.top, width: target.width, height: target.height };
      // the video windows (insetRight) and the tool dock below stay clear of the task
      moveViewRef.current?.((current) => zoomToBox(current, rel, box.width, box.height, { right: insetRightRef.current || 0, bottom: 84 }));
    };
    el.addEventListener('wheel', stopPageZoom, { passive: false });
    // Safari sends its own gesture events for a pinch
    el.addEventListener('gesturestart', stopGesture);
    el.addEventListener('gesturechange', stopGesture);
    el.addEventListener('scroll', unscroll);
    el.addEventListener('ws-reveal', reveal);
    el.addEventListener('ws-zoom', zoomToTask);
    viewport?.addEventListener?.('resize', keyboard);
    return () => {
      viewport?.removeEventListener?.('resize', keyboard);
      el.removeEventListener('wheel', stopPageZoom);
      el.removeEventListener('gesturestart', stopGesture);
      el.removeEventListener('gesturechange', stopGesture);
      el.removeEventListener('scroll', unscroll);
      el.removeEventListener('ws-reveal', reveal);
      el.removeEventListener('ws-zoom', zoomToTask);
    };
  }, []);
  // Moving the board without the hand tool: two fingers (pan + pinch) with any tool, one finger on a worksheet page
  // while filling it in, the middle mouse button anywhere. Handled on the stage before the drawing layer sees it.
  const touches = useRef(new Map());
  const nav = useRef(null);
  const navDown = (event) => {
    if (reading) return; // the reading page scrolls by itself
    if (event.target?.closest?.('.sb-scrollbar')) return; // the scrollbar handles its own drag
    const point = local(event);
    if (event.pointerType === 'mouse') {
      if (event.button !== 1) return;
      event.preventDefault(); event.stopPropagation();
      nav.current = { kind: 'pan', start: point, view, pointerId: event.pointerId };
      return;
    }
    if (event.pointerType !== 'touch') return;
    touches.current.set(event.pointerId, point);
    if (touches.current.size === 2) {
      // a second finger: whatever the first one started (a line, a shape) is dropped, the board moves instead
      gesture.current = null; setDraft(null);
      nav.current = { kind: 'pinch', start: [...touches.current.values()], view };
      event.stopPropagation();
    } else if (touches.current.size === 1 && filling && !event.target?.closest?.(BOARD_PART)) {
      nav.current = { kind: 'pan', start: point, view, pointerId: event.pointerId, moved: false };
    }
  };
  const navMove = (event) => {
    if (push && tool !== 'laser' && svgRef.current) push('cur', cursorMessage(livePage, screenToWorld(local(event), view)));
    const current = nav.current;
    if (!current) return;
    const point = local(event);
    if (current.kind === 'pinch') {
      if (!touches.current.has(event.pointerId)) return;
      touches.current.set(event.pointerId, point);
      const now = [...touches.current.values()];
      if (now.length >= 2) moveView(pinchView(current.view, current.start, now.slice(0, 2)));
      event.stopPropagation();
      return;
    }
    if (event.pointerId !== current.pointerId) return;
    const dx = point.x - current.start.x;
    const dy = point.y - current.start.y;
    if (!current.moved && Math.hypot(dx, dy) < 8 && event.pointerType === 'touch') return; // a tap on an answer field
    current.moved = true;
    moveView({ ...current.view, x: current.view.x + dx, y: current.view.y + dy });
    event.stopPropagation();
  };
  const navUp = (event) => {
    touches.current.delete(event.pointerId);
    const current = nav.current;
    if (!current) return;
    if (current.kind === 'pinch' ? touches.current.size < 2 : event.pointerId === current.pointerId) {
      nav.current = null;
      // a tap (no pan) goes on to the sheet: a double tap on a word looks it up (owner 2026-10-11, iPad)
      if (current.kind === 'pinch' || current.moved || event.pointerType === 'mouse') event.stopPropagation();
    }
  };
  const zoom = (factor) => {
    const rect = svgRef.current?.getBoundingClientRect();
    moveView((current) => zoomAt(current, factor, { x: (rect?.width || 800) / 2, y: (rect?.height || 500) / 2 }));
  };
  const fit = () => {
    const rect = svgRef.current?.getBoundingClientRect();
    // a worksheet page is read top-down: fit its width; anything else fits whole
    userMoved.current = false;
    setView(onWorksheet ? sheetFit(rect?.width || 800) : fitPage(bounds, rect?.width || 800, rect?.height || 500));
  };
  const clear = async () => {
    if (!(await askConfirm('Tühjendada see tahvel? Lukus materjalid jäävad alles.'))) return;
    service.clear(studentId, pageId).then(() => setHistory({ undo: [], redo: [] })).catch(fail('Tahvlit ei saanud tühjendada.'));
  };
  // the saved size of a text: wrapped estimate, or the editor's measured height when the browser wrapped more lines
  const measuredBox = (element, value) => {
    const box = textBoxOf(element, value);
    const area = editorRef.current;
    const real = area?.scrollHeight ? Math.ceil((area.scrollHeight + 4) / view.scale) : 0;
    return { ...box, h: Math.max(box.h, real) };
  };
  const saveText = () => {
    const element = byId.get(editing?.id);
    const { text = '', spans } = draftRef.current;
    // the note's real height, read while its field is still on screen (the estimate only where nothing is laid out)
    const noteField = element?.type === 'note' ? editorRef.current?.scrollHeight || 0 : 0;
    const noteHeight = element?.type === 'note' ? (noteField ? Math.max(element.h || 0, Math.ceil(noteField / view.scale)) : noteBox(element, text).h) : 0;
    const box = element?.type === 'text' ? measuredBox(element, spans ? textPatch(element, spans).text : text.slice(0, 4000)) : null;
    setEditing(null);
    // the last state goes to the other side at once (flush), the end after the save has landed
    if (element) typingPush?.('typing', typingMessage(livePage, element.id, text, spans), { now: true });
    const endTyping = () => typingPush?.('typing', typingMessage(livePage, ''), { now: true });
    if (!element) { endTyping(); return; }
    // a new element may still be on its way to the server: the save waits for its id
    const save = (target, patch, message) => settled(target).then((ready) => (ready ? update(ready, patch, message) : null));
    // a callout keeps its arrow without a label
    if (element.type === 'shape') {
      const label = text.slice(0, 500);
      if (label === (element.text || '')) endTyping();
      else save(element, { text: label }, 'Teksti ei saanud salvestada.').finally(endTyping);
      return;
    }
    if (!text.trim()) {
      settled(element).then((ready) => (ready ? service.remove(studentId, pageId, ready.id) : null)).catch(fail('Tühja elementi ei saanud eemaldada.')).finally(endTyping);
      return;
    }
    if (element.type === 'text' && spans) {
      const patch = textPatch(element, spans);
      if (patch.text.length > 4000) patch.text = patch.text.slice(0, 4000);
      const same = patch.text === element.text && JSON.stringify(patch.spans || []) === JSON.stringify(element.spans || []);
      if (same) { endTyping(); return; }
      save(element, { ...patch, ...box }, 'Teksti ei saanud salvestada.').finally(endTyping);
      return;
    }
    // a note grows with its text (audit T5): its new height is saved with it
    const grown = element.type === 'note' && noteHeight > (element.h || 0) + 2 ? { h: noteHeight } : {};
    if (text === element.text && !grown.h) { endTyping(); return; }
    const value = text.slice(0, element.type === 'note' ? 2000 : 4000);
    save(element, { text: value, ...(element.type === 'text' ? box : grown) }, 'Teksti ei saanud salvestada.').finally(endTyping);
  };
  // the open editor's callbacks: stable, so a letter never re-renders the board, and always the latest board state
  const editorActs = useRef(null);
  editorActs.current = { saveText, restyle, editingId: editing?.id || '' };
  const onEditorText = useCallback((text, spans) => {
    draftRef.current = { text, spans };
    const id = editorActs.current.editingId;
    if (id) typingPush?.('typing', typingMessage(livePage, id, text, spans));
  }, [typingPush, livePage]);
  // while the editor is open its text is repeated now and then, so the other screen keeps it through a pause
  // (its typing state goes stale after DRAFT_STALE_MS of quiet, made for a closed tab)
  const editingSession = editing?.session || 0;
  useEffect(() => {
    if (!editingSession || !typingPush) return undefined;
    const timer = globalThis.setInterval(() => {
      const id = editorActs.current.editingId;
      if (!id) return;
      const { text = '', spans } = draftRef.current || {};
      typingPush('typing', typingMessage(livePage, id, text, spans));
    }, TYPING_KEEPALIVE_MS);
    return () => globalThis.clearInterval(timer);
  }, [editingSession, typingPush, livePage]);
  const onEditorSave = useCallback(() => editorActs.current.saveText(), []);
  const onEditorNode = useCallback((node) => { editorRef.current = node; }, []);
  const onEditorWhole = useCallback((patch) => editorActs.current.restyle(patch), []);
  // ── anchored bookmarks: a word or a sentence of the worksheet (bookmarkAnchor.js) ──
  const openBookmark = (value) => {
    sheetPopups.current.forEach((close) => { try { close(); } catch { /* gone */ } });
    setSelChip(null);
    setRuleCard(null);
    setBookmark(value);
  };
  // the rule card of a rule bookmark (everyone reads it; who may change the bookmark gets „Muuda”)
  const openRuleCard = (element) => {
    sheetPopups.current.forEach((close) => { try { close(); } catch { /* gone */ } });
    setSelChip(null);
    setBookmark(null);
    setRuleCard(element);
  };
  // the text under a screen point: the drawing layer lets the pointer through for the look-up
  const textUnder = (x, y, sentence = false) => {
    if (!underlayNode) return null;
    const svg = svgRef.current;
    const before = svg?.style.pointerEvents || '';
    if (svg) svg.style.pointerEvents = 'none';
    try { return anchorFromPoint(underlayNode, x, y, { sentence }); } finally { if (svg) svg.style.pointerEvents = before; }
  };
  const openAnchored = (anchor, mode = '') => {
    if (!anchor) return;
    // the marker sits after the quote's last line; without a layout (hidden page) in the middle of the view
    const spot = underlayNode ? spotOf(locateAnchor(underlayNode, anchor), underlayNode) : null;
    const rect = svgRef.current?.getBoundingClientRect();
    const pin = spot?.pin || screenToWorld({ x: (rect?.width || 800) / 2, y: (rect?.height || 600) / 3 }, view);
    bookmarkSeq.current += 1;
    globalThis.getSelection?.()?.removeAllRanges?.();
    openBookmark({ x: pin.x, y: pin.y, anchor, key: `anchor-${bookmarkSeq.current}`, ...(mode ? { mode } : {}) });
  };
  const openAnchoredRef = useRef(openAnchored);
  useLayoutEffect(() => { openAnchoredRef.current = openAnchored; });
  const underlayRef = useRef(null);
  useLayoutEffect(() => { underlayRef.current = underlayNode; }, [underlayNode]);
  // for the sheet under the board (SheetAnnotations): its popup's „Järjehoidja”, and only one popup open at a time
  const sheetBookmarks = useMemo(() => ({
    // `head` (the block menu's „Lisa reegel selle juurde”): the block's first sentence; `mode: 'rule'` opens „Reegel”
    open: (where) => openAnchoredRef.current(where?.head ? blockHeadAnchor(underlayRef.current, where.blockId) : anchorFromOffsets(underlayRef.current, where || {}), where?.mode || ''),
    onPopup: () => { setSelChip(null); setBookmark((current) => (current ? null : current)); },
    register: (close) => { sheetPopups.current.add(close); return () => sheetPopups.current.delete(close); },
  }), []);
  // the teacher's right-click on the drawing layer over a task of the sheet goes to the task (its block menu,
  // worksheet-studio/useLiveBlockMenu.jsx); a drawn element there keeps it, and the learner's right-click never changes
  const sheetMenu = (event) => {
    if (!staff || !underlayNode || event.shiftKey || event.target?.closest?.('[data-element-id]')) return;
    const svg = svgRef.current;
    const before = svg?.style.pointerEvents || '';
    if (svg) svg.style.pointerEvents = 'none';
    let card = null;
    try { card = globalThis.document?.elementFromPoint?.(event.clientX, event.clientY)?.closest?.('.ws-page [data-block]') || null; } finally { if (svg) svg.style.pointerEvents = before; }
    if (!card || !underlayNode.contains(card)) return;
    event.preventDefault();
    event.stopPropagation();
    card.dispatchEvent(new globalThis.CustomEvent('ws-block-menu', { bubbles: true, detail: { x: event.clientX, y: event.clientY } }));
  };
  // The board's own right-click menu (tahvel audit S8): on a part one may move it selects that part (unless it is
  // already selected) and offers copy, paste, duplicate, delete and select all; on an empty place paste and select all.
  // Over a task of the worksheet the teacher's block menu keeps the right click (sheetMenu).
  const boardMenu = (event) => {
    const target = byId.get(event.target?.closest?.('[data-element-id]')?.dataset?.elementId);
    const pickable = Boolean(target) && movable(target) && canEdit(target);
    if (!pickable && (onWorksheet || target)) { sheetMenu(event); return; }
    event.preventDefault();
    event.stopPropagation();
    commitNudge();
    if (pickable) {
      if (tool !== 'select') setTool('select');
      if (!selected.includes(target.id)) setSelected([target.id]);
    }
    const width = globalThis.innerWidth || 1200;
    const height = globalThis.innerHeight || 800;
    setCtxMenu({ x: Math.max(8, Math.min(event.clientX, width - 236)), y: Math.max(8, Math.min(event.clientY, height - 240)), world: screenToWorld(local(event), view), canPaste: clipboard.current.length > 0 });
  };
  useEffect(() => {
    if (!ctxMenu) return undefined;
    const close = (event) => { if (!event.target?.closest?.('.sb-ctx')) setCtxMenu(null); };
    const gone = () => setCtxMenu(null);
    document.addEventListener('pointerdown', close, true);
    globalThis.addEventListener?.('wheel', gone, { passive: true });
    globalThis.addEventListener?.('blur', gone);
    return () => { document.removeEventListener('pointerdown', close, true); globalThis.removeEventListener?.('wheel', gone); globalThis.removeEventListener?.('blur', gone); };
  }, [ctxMenu]);
  useEffect(() => { setCtxMenu(null); }, [pageId]);
  // a text selected in the sheet (a student, or where no popup of the sheet took it): a small „Järjehoidja” beside it
  const checkSelection = (event) => {
    const node = underlayNode;
    // a right-click on the selection opens the teacher's text menu (useLiveBlockMenu), not this chip
    if (!node || event.button === 2) return;
    const touch = event.changedTouches?.[0];
    const at = { x: touch ? touch.clientX : event.clientX, y: touch ? touch.clientY : event.clientY };
    globalThis.setTimeout(() => {
      const doc = node.ownerDocument;
      const selection = doc.getSelection?.();
      if (!selection || selection.isCollapsed || !selection.rangeCount) return;
      const active = doc.activeElement;
      if (node.querySelector('.sa-composer') || (active && node.contains(active) && /^(INPUT|TEXTAREA)$/.test(active.tagName))) return;
      const range = selection.getRangeAt(0);
      const anchor = anchorFromRange(node, range);
      if (!anchor) return;
      const box = range.getBoundingClientRect?.();
      // above the selection (the word card of a double-clicked word opens below it); below when there is no room
      const point = box && box.width ? { x: box.left, y: box.top } : at;
      const stage = node.parentElement?.getBoundingClientRect?.() || { left: 0, top: 0, width: 800 };
      const above = (point.y || 0) - stage.top - 42;
      setSelChip({ anchor, left: Math.max(8, Math.min((stage.width || 800) - 150, (point.x || 0) - stage.left)), top: above >= 8 ? above : (box && box.height ? box.bottom - stage.top + 8 : 8) });
    }, 0);
  };
  useEffect(() => {
    if (!selChip) return undefined;
    const doc = globalThis.document;
    const gone = () => { const selection = doc?.getSelection?.(); if (!selection || selection.isCollapsed) setSelChip(null); };
    doc?.addEventListener('selectionchange', gone);
    return () => doc?.removeEventListener('selectionchange', gone);
  }, [selChip]);
  useEffect(() => () => globalThis.clearTimeout(pendingWord.current?.timer), []);
  // where the anchored bookmarks of this page are in the sheet now (board units): highlight boxes and the marker
  const anchoredElements = useMemo(() => elements.filter(isAnchoredBookmark), [elements]);
  const [anchorSpots, setAnchorSpots] = useState({});
  useEffect(() => {
    // (off a worksheet the markers use their stored place: `anchorSpots` is not read there)
    if (!onWorksheet || !underlayNode || !anchoredElements.length) return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const next = {};
      anchoredElements.forEach((element) => {
        const spot = spotOf(locateAnchor(underlayNode, element.anchor), underlayNode);
        if (spot) next[element.id] = spot;
      });
      setAnchorSpots((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    };
    const later = () => { if (!frame) frame = globalThis.requestAnimationFrame ? globalThis.requestAnimationFrame(measure) : globalThis.setTimeout(measure, 16); };
    measure();
    const mutations = globalThis.MutationObserver ? new globalThis.MutationObserver(later) : null;
    mutations?.observe(underlayNode, { childList: true, subtree: true, characterData: true });
    const sizes = globalThis.ResizeObserver ? new globalThis.ResizeObserver(later) : null;
    sizes?.observe(underlayNode);
    return () => {
      mutations?.disconnect(); sizes?.disconnect();
      if (frame) { globalThis.cancelAnimationFrame?.(frame); globalThis.clearTimeout(frame); }
    };
  }, [onWorksheet, underlayNode, anchoredElements]);
  // the marker opens the note (read only for what one may not change); the eraser removes it from the board
  const pinDown = (event, element) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.stopPropagation(); event.preventDefault();
    if (tool === 'eraser') { if (canEdit(element)) erase(element); return; }
    if (isRuleBookmark(element)) { openRuleCard(element); return; }
    openBookmark({ element });
  };
  // the open rule card follows its element (a change by the teacher shows at once); gone from the board → no card
  const ruleCardElement = ruleCard && !bookmark ? elements.find((item) => item.id === ruleCard.id && isRuleBookmark(item)) || null : null;
  const closeRuleCard = () => setRuleCard(null);
  const editRuleCard = () => { if (ruleCardElement) openBookmark({ element: ruleCardElement }); };
  // „Järjehoidja / Kleebis”: the sheet on the board and the student's note in „Minu vead” (not on a group board)
  const notesStudentId = service.root === 'groupBoards' ? '' : studentId;
  const saveBookmark = async ({ text, ink, color: paper, rule = null, gov = null }, current = bookmark) => {
    if (!current || bookmarkEmpty({ text, ink, rule }) || (current.element && !canEdit(current.element))) return;
    setBookmarkSaving(true);
    const element = current.element || null;
    const anchor = element?.anchor || current.anchor || null;
    let noteId = element?.noteId || '';
    let noteError = '';
    if (notesStudentId && noteService) {
      const fresh = () => noteService.add(noteRecord({ studentId: notesStudentId, text, ink, color: paper, pageId: pageId || '', pageTitle: pageId ? pageTitle : 'Tahvel', user, staff, anchor, rule, gov }));
      try {
        if (noteId) await noteService.update(noteId, notePatch({ text, ink, color: paper, rule, gov })).catch(fresh).then((id) => { if (typeof id === 'string') noteId = id; });
        else noteId = await fresh();
      } catch {
        noteError = 'Järjehoidja on tahvlil, aga „Minu vead” alla ei saanud seda salvestada.';
      }
    }
    const data = bookmarkElement({ x: element ? element.x : current.x, y: element ? element.y : current.y, text, ink, color: paper, noteId, anchor, rule, gov });
    try {
      if (element) {
        const { type, bookmark: mark, x, y, w, h, anchor: kept, ...patch } = data; // eslint-disable-line no-unused-vars
        await update(element, patch, 'Järjehoidjat ei saanud salvestada.');
      } else if (!(await add(data, 'Järjehoidjat ei saanud lisada.'))) return;
      setBookmark(null);
    } finally {
      setBookmarkSaving(false);
      if (noteError) setError(noteError);
    }
  };
  // ── „📘 Reegel”: a rule of the catalogue / „Minu reeglid” as a rule chip next to the task (bookmarkModel.js) ──
  const noteBlock = (event) => {
    const id = topBlock(event.target?.closest?.('.ws-page [data-block]'))?.dataset?.block;
    if (id) lastBlock.current = id;
  };
  const findRuleSpot = () => {
    const rect = svgRef.current?.getBoundingClientRect();
    const middle = () => {
      const center = screenToWorld({ x: (rect?.width || 800) / 2, y: (rect?.height || 600) / 3 }, view);
      return { x: Math.round(center.x - RULE_CHIP_SIZE.w / 2), y: Math.round(center.y), label: '' };
    };
    if (!underlayNode) return middle();
    const blocks = [...underlayNode.querySelectorAll('.ws-page [data-block]')].filter((node) => topBlock(node) === node);
    let block = blocks.find((node) => node.dataset.block === lastBlock.current) || null;
    if (!block && rect) {
      // none pressed yet: the task nearest the upper third of what is on screen
      const aim = rect.top + rect.height / 3;
      const near = (node) => { const box = node.getBoundingClientRect(); return box.bottom < rect.top || box.top > rect.bottom ? Infinity : Math.abs(box.top - aim); };
      block = blocks.reduce((best, node) => (near(node) < (best ? near(best) : Infinity) ? node : best), null);
    }
    if (!block) return middle();
    const base = underlayNode.getBoundingClientRect();
    const box = block.getBoundingClientRect();
    const scale = view.scale || 1;
    // the first free place at the task's right edge, from the top down: the chip must not cover its heading, words,
    // fields or pictures; with no free place it goes just under the task (the teacher can still move it)
    const chip = { w: RULE_CHIP_SIZE.w * scale, h: RULE_CHIP_SIZE.h * scale };
    const left = box.right - chip.w - 8 * scale;
    const taken = busyRects(block);
    let y = null;
    for (let top = box.top + 8 * scale; top + chip.h <= box.bottom - 4 * scale; top += 8 * scale) {
      if (!taken.some((rect) => rect.right > left - 4 && rect.left < left + chip.w + 4 && rect.bottom > top - 4 && rect.top < top + chip.h + 4)) { y = top; break; }
    }
    if (y === null) {
      // no free place in the task: the rule is pinned to the task's heading (a small blue marker, as „Järjehoidja” →
      // „Reegel” on a word), so nothing of the task is covered; the student opens the card from the marker
      const head = block.querySelector('h1, h2, h3, h4, h5, b, strong');
      const range = head ? underlayNode.ownerDocument.createRange() : null;
      range?.selectNodeContents(head);
      const anchor = range ? anchorFromRange(underlayNode, range) : null;
      const pin = anchor ? spotOf(locateAnchor(underlayNode, anchor), underlayNode)?.pin : null;
      if (anchor && pin) return { x: pin.x, y: pin.y, anchor, label: blockLabel(block) };
    }
    return {
      x: Math.round(Math.max(0, (left - base.left) / scale)),
      y: Math.round(y === null ? (box.top - base.top) / scale + 8 : (y - base.top) / scale),
      label: blockLabel(block),
    };
  };
  const toggleRules = () => {
    if (ruleSpot) { setRuleSpot(null); return; }
    setMediaOpen(false);
    setRuleSpot(findRuleSpot());
  };
  const placeRule = async ({ rule, gov = null }) => {
    if (!ruleSpot || rulePlacing) return;
    setRulePlacing(true);
    try {
      await saveBookmark({ text: '', ink: [], color: undefined, rule, gov }, { x: ruleSpot.x, y: ruleSpot.y, key: 'rule', ...(ruleSpot.anchor ? { anchor: ruleSpot.anchor } : {}) });
      setRuleSpot(null);
    } finally { setRulePlacing(false); }
  };
  const pickImage = async (file) => {
    if (!file || !uploadImage) return;
    setUploading(true);
    setError('');
    try {
      const uploaded = await uploadImage(file);
      const size = await imageSize(uploaded.url);
      await insertFile({ url: uploaded.url, storagePath: uploaded.storagePath, kind: 'image', ...size });
    } catch (nextError) {
      setError(nextError?.message || 'Pilti ei saanud lisada.');
    } finally {
      setUploading(false);
    }
  };

  // a search result dropped at a screen point (or tapped: the middle of the visible board) becomes an image element
  const placeMedia = async (item, client = null) => {
    if (!staff || !item?.full || placing) return;
    const rect = svgRef.current?.getBoundingClientRect();
    const box = { w: rect?.width || 900, h: rect?.height || 600 };
    const at = client && rect && Number.isFinite(client.x) && Number.isFinite(client.y) ? { x: client.x - rect.left, y: client.y - rect.top } : { x: box.w / 2, y: box.h / 2 };
    setPlacing(item.id || item.full);
    setError('');
    try {
      const { url, storagePath } = await placeableImage(item, { upload: uploadImage });
      const size = item.width && item.height ? { width: item.width, height: item.height } : await imageSize(url);
      await add(mediaElement({ url, storagePath, ...size, credit: item.credit, sourceUrl: item.sourceUrl }, screenToWorld(at, view), view, box), 'Pilti ei saanud tahvlile lisada.');
    } finally {
      setPlacing('');
    }
  };
  const mediaDragOver = (event) => {
    if (!staff || !Array.from(event.dataTransfer?.types || []).includes(MEDIA_MIME)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };
  const mediaDrop = (event) => {
    const item = staff ? readPayload(event.dataTransfer?.getData(MEDIA_MIME)) : null;
    if (!item) return;
    event.preventDefault();
    placeMedia(item, { x: event.clientX, y: event.clientY });
  };

  const render = (element) => {
    const common = { 'data-element-id': element.id };
    if (element.type === 'stroke') {
      const d = element.live ? smoothPathFor(element.points) : pathFor(element.points);
      const line = <path {...common} d={d} fill="none" stroke={element.color || COLORS[0]} strokeWidth={element.strokeWidth || 4} strokeLinecap="round" strokeLinejoin="round" style={isMarker(element) ? { mixBlendMode: 'multiply' } : undefined} />;
      // a thin line is caught within ~12 screen px of it, not only on its ink (tahvel audit S1)
      const reach = 12 / (view.scale || 1);
      if (element.live || (element.strokeWidth || 4) >= reach) return line;
      return <>{line}<path {...common} className="sb-hit" d={d} fill="none" stroke="transparent" strokeWidth={reach} strokeLinecap="round" strokeLinejoin="round" /></>;
    }
    if (element.type === 'shape') {
      const stroke = { stroke: element.color || COLORS[0], strokeWidth: element.strokeWidth || 3, fill: 'none' };
      // an empty rectangle or ellipse is caught inside too (tahvel audit S1: only the thin outline was 7–10 % of it);
      // not on a worksheet, where the answer fields under it must keep their clicks; board.css keeps the inside for the
      // pointer only („Vali ja täida”)
      const hollow = onWorksheet ? stroke : { ...stroke, fill: 'transparent', className: 'sb-hollow' };
      if (element.shape === 'ellipse') return <ellipse {...common} {...hollow} cx={element.x + element.w / 2} cy={element.y + element.h / 2} rx={Math.abs(element.w / 2)} ry={Math.abs(element.h / 2)} />;
      if (isArrowLike(element)) {
        const d = arrowPathD(element);
        const label = element.shape === 'callout' ? calloutBox(element) : null;
        return <g {...common}>
          <path {...stroke} d={d} strokeLinecap="round" />
          {arrowHeads(element).map((points, index) => <polyline key={index} {...stroke} points={points} strokeLinecap="round" strokeLinejoin="round" />)}
          <path d={d} stroke="transparent" strokeWidth="14" fill="none" />
          {label ? <g className="sb-callout">
            <rect x={label.x} y={label.y} width={label.w} height={label.h} rx="10" fill="#fff" stroke={stroke.stroke} strokeWidth={Math.max(1.5, stroke.strokeWidth * 0.6)} />
            <foreignObject x={label.x} y={label.y} width={label.w} height={label.h}><div data-element-id={element.id} className="sb-callout__text" style={{ fontSize: label.fontSize, color: stroke.stroke }}>{element.text || ''}</div></foreignObject>
          </g> : null}
        </g>;
      }
      return <rect {...common} {...hollow} x={element.x} y={element.y} width={element.w} height={element.h} rx="4" />;
    }
    if (isAnchoredBookmark(element) && isRuleBookmark(element)) {
      // a rule bookmark (2026-12-06): the quote underlined in blue, a small blue rule marker that opens the rule card
      const spot = onWorksheet ? anchorSpots[element.id] : null;
      const pin = spot?.pin || { x: element.x, y: element.y };
      const k = 1 / (view.scale || 1);
      return <g {...common} className="sb-anchor sb-anchor--rule">
        {(spot?.rects || []).map((box, index) => <rect key={index} className="sb-anchor__rule-line" x={box.x} y={box.y + box.h - 1.5 * k} width={box.w} height={2.5 * k} rx={k} fill="#1f4fd8" pointerEvents="none" />)}
        <g className="sb-anchor__pin" data-element-id={element.id} role="button" tabIndex={0} aria-label={`Reegel: ${element.rule.title}`} pointerEvents="auto"
          transform={`translate(${pin.x} ${pin.y}) scale(${k})`}
          onPointerDown={(event) => acts.current.pinDown(event, element)} onDoubleClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); acts.current.openRuleCard(element); } }}>
          <title>{`Reegel: ${element.rule.title}`}</title>
          <rect x="0" y="-15" width="16" height="17" rx="4" fill="#1f4fd8" />
          <path d="M3.5 -11h3.2c.8 0 1.3.4 1.3 1v8.2c0-.5-.5-.9-1.3-.9H3.5zM12.5 -11H9.3c-.8 0-1.3.4-1.3 1v8.2c0-.5.5-.9 1.3-.9h3.2z" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      </g>;
    }
    if (isAnchoredBookmark(element)) {
      // the quote highlighted in the paper's colour, a small marker after it (the stored place when the text is not here)
      const spot = onWorksheet ? anchorSpots[element.id] : null;
      const pin = spot?.pin || { x: element.x, y: element.y };
      const quote = element.anchor.quote.length > 60 ? `${element.anchor.quote.slice(0, 57)}…` : element.anchor.quote;
      return <g {...common} className="sb-anchor">
        {(spot?.rects || []).map((box, index) => <rect key={index} className="sb-anchor__mark" x={box.x} y={box.y} width={box.w} height={box.h} rx="2" fill={anchorTint(element.color)} pointerEvents="none" />)}
        <g className="sb-anchor__pin" data-element-id={element.id} role="button" tabIndex={0} aria-label={`Järjehoidja: „${quote}”`} pointerEvents="auto"
          transform={`translate(${pin.x} ${pin.y}) scale(${1 / (view.scale || 1)})`}
          onPointerDown={(event) => acts.current.pinDown(event, element)} onDoubleClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (isRuleBookmark(element)) acts.current.openRuleCard(element); else acts.current.openBookmark({ element }); } }}>
          <title>{`${anchorLabel(element.anchor)}: ${element.anchor.quote}`}</title>
          <rect x="0" y="-15" width="14" height="17" rx="3" fill={anchorTint(element.color)} stroke="#b45309" strokeWidth="1.2" />
          <path d="M4 -11.5h6v9.5l-3-2.3-3 2.3z" fill="#b45309" />
        </g>
      </g>;
    }
    if (isRuleChip(element)) {
      // a free rule bookmark: a small chip (an older one stored at the big note size is drawn small too)
      return <foreignObject {...common} x={element.x} y={element.y} width={element.w} height={Math.min(element.h, RULE_CHIP_SIZE.h)} onDoubleClick={(event) => { event.stopPropagation(); acts.current.openRuleCard(element); }}>
        <div data-element-id={element.id} className="sb-note sb-rule-chip">
          <span className="sb-rule-chip__title">Reegel: {element.rule.title}</span>
          <button type="button" className="sb-rule-chip__open" aria-label={`Ava reegel: ${element.rule.title}`} onPointerDown={(event) => { if (acts.current.tool === 'eraser') return; event.stopPropagation(); event.preventDefault(); acts.current.openRuleCard(element); }}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); acts.current.openRuleCard(element); } }}>Ava</button>
        </div>
      </foreignObject>;
    }
    if (isBookmark(element)) {
      return <foreignObject {...common} x={element.x} y={element.y} width={element.w} height={element.h} onDoubleClick={(event) => { event.stopPropagation(); if (acts.current.canEdit(element)) acts.current.openEditor(element, event); }}>
        <div data-element-id={element.id} className="sb-note sb-note--bookmark" style={{ background: element.color }}>
          {element.ink?.length ? <svg className="sb-note__ink" viewBox={`0 0 ${INK_BOX.w} ${INK_BOX.h}`} preserveAspectRatio="none" aria-hidden="true">{element.ink.map((item, index) => <path key={index} d={item.d} stroke={item.c} strokeWidth={item.w} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</svg> : null}
          {element.text ? <span className="sb-note__text">{element.text}</span> : null}
          {element.rule?.title ? <span className="sb-note__rule">Reegel: {element.rule.title}</span> : null}
          {!element.text && !element.ink?.length && !element.rule?.title ? <span className="sb-note__text is-empty">Järjehoidja</span> : null}
        </div>
      </foreignObject>;
    }
    if (element.type === 'note' || element.type === 'text') {
      const isNote = element.type === 'note';
      const runs = isNote ? null : spansOf(element);
      const rich = runs && runs.some((span) => Object.keys(span).length > 1);
      // a text with answer boxes has taller lines (board.css .has-gaps): it is measured, see GapTextBox
      const gaps = fillable(element);
      const textStyle = isNote ? { background: element.color } : { color: element.color, fontSize: element.fontSize || 18, fontFamily: fontCss(element.fontFamily) };
      if (gaps) {
        return <foreignObject {...common} x={element.x} y={element.y} width={element.w} height={gapHeights[element.id] || Math.max(element.h, textBox(element.text || '', element.fontSize || 18, 60, { width: element.w }).h) * 1.35} onDoubleClick={(event) => { event.stopPropagation(); if (acts.current.canEdit(element)) acts.current.openEditor(element, event); }}>
          <GapTextBox id={element.id} onHeight={reportGapHeight} style={textStyle}><BlankFillText element={element} onSave={(gap, value) => acts.current.saveFill(element)(gap, value)} /></GapTextBox>
        </foreignObject>;
      }
      return <foreignObject {...common} x={element.x} y={element.y} width={element.w} height={isNote ? element.h : Math.max(element.h, textBox(element.text || '', element.fontSize || 18, 60, { width: element.w }).h)} onDoubleClick={(event) => { event.stopPropagation(); if (acts.current.canEdit(element)) acts.current.openEditor(element, event); }}>
        <div data-element-id={element.id} className={isNote ? 'sb-note' : 'sb-text'} style={textStyle}>{rich
          ? runs.map((span, index) => <span key={index} data-element-id={element.id} style={spanCss(span, element.fontSize || 18)}>{span.t}</span>)
          : element.text || (isNote ? 'Topeltklõps, et kirjutada' : 'Tekst')}</div>
      </foreignObject>;
    }
    if (element.type === 'image') {
      const picture = <image {...common} href={element.url} x={element.x} y={element.y} width={element.w} height={element.h} preserveAspectRatio="xMidYMid meet" />;
      if (!element.credit && !element.sourceUrl) return picture;
      // „ⓘ”: the licence, author and source of a picture from the internet, the same size at every zoom
      const r = 9 / view.scale;
      const badge = <g className="sb-credit" transform={`translate(${element.x + element.w - r * 1.4} ${element.y + element.h - r * 1.4})`}>
        <title>{[element.credit, element.sourceUrl].filter(Boolean).join('\n')}</title>
        <circle r={r} />
        <text y={r * 0.42} fontSize={r * 1.3} textAnchor="middle">i</text>
      </g>;
      return <>{picture}{element.sourceUrl ? <a href={element.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Pildi allikas: ${element.credit || element.sourceUrl}`} onPointerDown={(event) => event.stopPropagation()}>{badge}</a> : badge}</>;
    }
    if (element.type === 'pdf') return <foreignObject {...common} x={element.x} y={element.y} width={Math.max(element.w, 160)} height={room ? Math.max(element.h, 120) : Math.max(Math.min(element.h, 120), 60)}>
      {room ? <div data-element-id={element.id} className="sb-pdf sb-pdf--page"><iframe title={`PDF: ${element.name || 'materjal'}`} src={`${element.url}#toolbar=0&navpanes=0&view=FitH`} /><span>{element.name || 'PDF'} · <a href={element.url} target="_blank" rel="noreferrer">Ava PDF</a></span></div>
        : <div data-element-id={element.id} className="sb-pdf"><strong>{element.name || 'PDF'}</strong><a href={element.url} target="_blank" rel="noreferrer">Ava PDF</a></div>}
    </foreignObject>;
    return null;
  };

  // Every element's drawing is kept until the element or what its drawing depends on changes (tahvel audit P1): a
  // letter typed, a cursor or a line of the other side, a selection no longer builds all elements again. Handlers
  // inside a drawing reach the board's current state through `acts` (never a stale one).
  const acts = useRef(null);
  acts.current = { pinDown, openRuleCard, openBookmark, openEditor, canEdit, saveFill, tool };
  const drawings = useRef(new Map());
  const drawingDeps = [view.scale, onWorksheet, staff, room, anchorSpots, gapHeights];
  const renderCached = (element) => {
    const hit = drawings.current.get(element.id);
    if (hit && hit.element === element && hit.deps.every((value, index) => value === drawingDeps[index])) return hit.node;
    const node = render(element);
    drawings.current.set(element.id, { element, deps: drawingDeps, node });
    return node;
  };
  // drawings of elements that are gone are let go
  useEffect(() => {
    if (drawings.current.size <= elements.length + 20) return;
    const ids = new Set(elements.map((element) => element.id));
    drawings.current.forEach((_value, id) => { if (!ids.has(id)) drawings.current.delete(id); });
  });

  const editingElement = editing ? byId.get(editing.id) : null;
  const palette = tool === 'note' ? NOTE_COLORS : tool === 'marker' ? MARKER_COLORS : room ? ROOM_COLORS : COLORS;
  const activeColor = tool === 'note' ? noteColor : tool === 'marker' ? marker : color;
  const chooseColor = (value) => {
    if (tool === 'note') { setNoteColor(value); return; }
    if (tool === 'marker') { setMarker(value); return; }
    if (styleSelection({ c: value })) return;
    setColor(value);
    if (editingText()) { restyle({ color: value }); return; }
    if (tool === 'select') restyleSelected({ color: value });
  };
  const fontButtons = <div className="sb-style__fonts" role="group" aria-label="Kiri">{Object.entries(FONTS).map(([key, item]) => <button type="button" key={key} className={font === key ? 'is-active' : ''} aria-pressed={font === key} style={{ fontFamily: item.css }} onMouseDown={(event) => event.preventDefault()} onClick={() => pickFont(key)}>{item.label}</button>)}</div>;
  const toolButton = ([key, label, Icon, hint]) => <button type="button" key={key} className={tool === key ? 'is-active' : ''} aria-pressed={tool === key} aria-label={label} title={hint || label} onClick={() => { setTool(key); setShapesOpen(false); if (key !== 'select') setSelected([]); }}><Icon size={room ? 20 : 18} /></button>;
  const zoomControls = <>
    <button type="button" aria-label="Vähenda" onClick={() => zoom(1 / 1.2)}><Minus size={16} /></button>
    <span className="sb-zoom">{Math.round(view.scale * 100)}%</span>
    <button type="button" aria-label="Suurenda" onClick={() => zoom(1.2)}><Plus size={16} /></button>
    <button type="button" aria-label="Sobita" title="Näita kõike" onClick={fit}><Maximize size={16} /></button>
  </>;

  // the live size of an element being resized: alone (`resizing.id`) or with its group (`resizing.group`)
  const resizedPatch = (id) => (resizing?.id === id ? resizing.patch : resizing?.group?.get(id) || null);
  const shownSelection = selectedElements.map((element) => { const patch = resizedPatch(element.id); return patch ? { ...element, ...patch } : element; });
  const selectionBounds = tool === 'select' ? unionBounds(shownSelection) : null;
  const selectionBox = selectionBounds && moving && !moving.live ? { x1: selectionBounds.x1 + moving.dx, y1: selectionBounds.y1 + moving.dy, x2: selectionBounds.x2 + moving.dx, y2: selectionBounds.y2 + moving.dy } : selectionBounds;
  const mediaHover = (event) => {
    if (!onWorksheet || filling) { if (overMedia) setOverMedia(false); return; }
    const stack = globalThis.document?.elementsFromPoint?.(event.clientX, event.clientY) || [];
    const hit = stack.some((node) => node.closest?.('.sb-underlay .ws-audio, .sb-underlay audio, .sb-underlay video'));
    if (hit !== overMedia) setOverMedia(hit);
  };
  // a tap without a hover before it (tablet): the tap on the player plays or pauses it
  const mediaDown = (event) => {
    if (!onWorksheet || filling || event.target?.tagName?.toLowerCase?.() === 'audio') return false;
    const stack = globalThis.document?.elementsFromPoint?.(event.clientX, event.clientY) || [];
    const bar = stack.map((node) => node.closest?.('.sb-underlay .ws-audio')).find(Boolean);
    const audio = bar?.querySelector?.('audio');
    if (!audio) return false;
    event.preventDefault(); event.stopPropagation();
    if (audio.paused) audio.play?.()?.catch?.(() => {}); else audio.pause?.();
    return true;
  };
  // „Vali ja täida” on a worksheet page: the layer is see-through (the sheet's fields take clicks and typing) except for
  // the board's own parts the user may move — a teacher's material for a student, a locked one, lets clicks through too,
  // and so does a highlighter line: it marks the sheet's text and must not cover the words and gaps under it (the eraser
  // still removes it)
  const pointerFor = (element) => (filling && movable(element) && canEdit(element) && !isMarker(element) ? 'auto' : undefined);
  // a press on the sheet or beside it clears the selection; on the empty desk beside the sheet (mouse / pen) it draws a
  // frame to select several, as on a plain page. Never a selection block for a press on the sheet itself.
  const sheetPointerDown = (event) => {
    if (!filling || (event.button !== undefined && event.button !== 0)) return;
    if (event.target?.closest?.(BOARD_PART)) return;
    if (event.target === event.currentTarget && event.pointerType !== 'touch' && !spaceHeld) {
      const raw = screenToWorld(local(event), view);
      gesture.current = { kind: 'marquee', start: raw, add: event.shiftKey, stage: true };
      blockSelection();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      return;
    }
    if (selected.length && !event.shiftKey) setSelected([]);
  };
  const stageMarquee = (event) => {
    if (!gesture.current?.stage) return;
    if (event.type === 'pointermove') move(event); else up(event);
  };
  const scrollbar = onWorksheet ? scrollbarFor(view, bounds, stageHeight) : null;
  // reading view ⇄ board view: in the lesson room a button in the page tab bar (it never lies over the video windows)
  const readingToggle = onWorksheet && reading ? <button type="button" className="sb-reading-toggle" onClick={() => setViewChoice('board')}
    title={elements.length ? 'Tahvlivaade: tööleht koos õpetaja märkmetega' : 'Tahvlivaade: tööleht tahvlil'}>Tahvlivaade{elements.length && !room ? ' · õpetaja märkmed' : ''}</button> : null;
  const boardToggle = onWorksheet && !reading && (narrow || tablet) ? <button type="button" className="sb-reading-toggle" onClick={() => setViewChoice('reading')} title="Lugemisvaade: tööleht ühe veeruna">Lugemisvaade</button> : null;
  const readingStage = <div ref={stageRef} className="sb-stage has-worksheet is-reading">
    <div className="sb-reading ws-narrow" data-testid="worksheet-reading"><SheetFlowContext.Provider value>{activeSheet?.content}</SheetFlowContext.Provider></div>
    {room ? null : readingToggle}
  </div>;
  const stage = reading ? readingStage : <div ref={stageRef} className={`sb-stage tool-${spaceHeld ? 'hand' : tool} ${onWorksheet ? 'has-worksheet' : ''}`} onWheel={filling ? wheel : undefined}
    onDragOver={mediaDragOver} onDrop={mediaDrop}
    onPointerDownCapture={(event) => { noteBlock(event); if (event.target?.closest?.('.sb-gap')) return; if (!mediaDown(event)) { sheetPointerDown(event); navDown(event); } }} onPointerMove={stageMarquee} onPointerUp={stageMarquee} onPointerCancel={stageMarquee} onPointerMoveCapture={(event) => { mediaHover(event); navMove(event); }} onPointerUpCapture={navUp} onPointerCancelCapture={navUp} onPointerLeave={push ? () => push('cur', cursorMessage(livePage, null), { now: true }) : undefined}>
    {room ? null : boardToggle}
    {!staff && elements.some(fillable) ? <p className="sb-fill-hint" role="note">Kirjuta vastused kastidesse · Впиши ответы</p> : null}
    {onWorksheet ? <div ref={setUnderlayNode} id="sb-worksheet" className="sb-underlay" style={{ width: WORKSHEET_WIDTH, transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }} onMouseUp={checkSelection} onTouchEnd={checkSelection}>
      <BoardBookmarkContext.Provider value={sheetBookmarks}>{activeSheet.content}</BoardBookmarkContext.Provider>
    </div> : null}
    <svg ref={svgRef} role="img" aria-label="Õpilase tahvel" style={(filling && !grabbing) || overMedia ? { pointerEvents: 'none' } : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={tool === 'laser' ? () => onPointer?.(null) : undefined} onWheel={filling ? undefined : wheel} onContextMenu={boardMenu} onDoubleClick={(event) => {
      const point = screenToWorld(local(event), view);
      const callout = byId.get(event.target?.closest?.('[data-element-id]')?.dataset?.elementId);
      const hit = editableText(callout) ? callout : textAt(elements, point);
      if (hit && (staff || !teacherMaterial(hit))) openEditor(hit, event);
    }}>
      <defs>
        <pattern id="sb-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#d0d5dd" /></pattern>
        <pattern id="sb-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#e4e7ec" strokeWidth="1" /></pattern>
        <pattern id="sb-lines" width="40" height="40" patternUnits="userSpaceOnUse"><line x1="0" y1="39.5" x2="40" y2="39.5" stroke="#c7d7fe" strokeWidth="1" /></pattern>
      </defs>
      <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
        {onWorksheet ? null : <>
          <rect className="sb-sheet" x={bounds.x1} y={bounds.y1} width={bounds.x2 - bounds.x1} height={bounds.y2 - bounds.y1} rx="6" />
          {paper === 'plain' ? null : <rect className={`sb-paper is-${paper}`} x={bounds.x1} y={bounds.y1} width={bounds.x2 - bounds.x1} height={bounds.y2 - bounds.y1} fill={`url(#sb-${paper})`} pointerEvents="none" />}
        </>}
        {elements.map((element) => {
          // the other side dragging it or typing into it right now
          const remoteShift = here.move?.ids.includes(element.id) ? here.move : null;
          const own = moving?.ids.has(element.id) ? moving : null;
          const shift = own && !own.live ? own : own ? null : remoteShift;
          const typed = here.typing?.id === element.id && editing?.id !== element.id ? { text: here.typing.text, ...(here.typing.spans ? { spans: here.typing.spans } : {}) } : null;
          const patch = resizing ? resizedPatch(element.id) : null;
          // the other side's letters with the size its editor has (a new text is only TEXT_MIN_WIDTH wide until saved)
          const shown = patch ? { ...element, ...patch } : typed ? withTypedText(element, typed) : element;
          return <g key={element.id} className={own?.live ? 'sb-moving' : undefined} transform={shift ? `translate(${shift.dx} ${shift.dy})` : undefined} pointerEvents={pointerFor(element)}>{renderCached(shown)}</g>;
        })}
        {/* Alt-drag: the originals stay in their place while the copies move */}
        {moving?.copy ? <g key="__copies" className="sb-copy-origin" pointerEvents="none">{[...moving.ids].map((id) => byId.get(id)).filter(Boolean).map((element) => <g key={element.id}>{renderCached(element)}</g>)}</g> : null}
        {here.draft ? <g key="__remote" className="sb-remote-draft" data-testid="remote-draft" pointerEvents="none">{render({ ...(remoteDraft || here.draft.draft), id: '__remote', live: true })}</g> : null}
        {draft ? <g key="__draft">{render({ ...draft, id: draft.id || '__draft', live: true })}</g> : null}
        {here.typing && byId.get(here.typing.id) ? (() => {
          const element = byId.get(here.typing.id);
          return <text className="sb-typing" data-testid="remote-typing" x={element.x} y={element.y - 6 / view.scale} fontSize={12 / view.scale} pointerEvents="none">{`${live?.peerName || 'Teine'} kirjutab…`}</text>;
        })() : null}
        {/* the other side's cursor as on a Miro board: an arrow with a name tag, gliding between the messages */}
        {here.cursor ? (() => {
          const name = String(live?.peerName || 'Teine').split(' ')[0].slice(0, 24);
          return <g className="sb-cursor" data-testid="remote-cursor" style={{ transform: `translate(${here.cursor.x}px, ${here.cursor.y}px) scale(${1 / view.scale})` }} pointerEvents="none">
            <path d="M0 0 L0 16 L4.5 12 L7.5 19 L10 18 L7 11 L13 11 Z" />
            <rect x="12" y="16" rx="6" width={name.length * 7 + 14} height="20" />
            <text x="19" y="30">{name}</text>
          </g>;
        })() : null}
        {selectionBox ? <g className={moving?.live ? 'sb-selection sb-moving' : 'sb-selection'} pointerEvents={filling ? 'auto' : undefined}>
          <rect x={selectionBox.x1 - 6 / view.scale} y={selectionBox.y1 - 6 / view.scale} width={selectionBox.x2 - selectionBox.x1 + 12 / view.scale} height={selectionBox.y2 - selectionBox.y1 + 12 / view.scale} fill="none" stroke="#4f7cff" strokeWidth={1.5 / view.scale} strokeDasharray={`${6 / view.scale} ${4 / view.scale}`} pointerEvents="none" />
          {selectedElements.length === 1 && !moving && isArrowLike(shownSelection[0]) ? (() => {
            const shown = shownSelection[0];
            const r = 7 / view.scale;
            const mid = curveMiddle(shown);
            const handle = (key, point, label) => <circle key={key} data-handle={key} aria-label={label} cx={point.x} cy={point.y} r={r} fill={key === 'bend' ? '#4f7cff' : '#fff'} stroke="#4f7cff" strokeWidth={2 / view.scale} className="sb-handle sb-handle--point" />;
            return <>{handle('start', { x: shown.x, y: shown.y }, 'Nihuta algust')}{handle('end', { x: shown.x + shown.w, y: shown.y + shown.h }, 'Nihuta otsa')}{shown.shape !== 'callout' ? handle('bend', mid, 'Kõverda') : null}</>;
          })() : null}
          {selectedElements.length === 1 && !moving && !isArrowLike(shownSelection[0]) ? (() => {
            const size = (coarse ? 24 : 16) / view.scale;
            return <rect data-handle="se" aria-label="Muuda suurust" x={selectionBox.x2 + 6 / view.scale - size / 2} y={selectionBox.y2 + 6 / view.scale - size / 2} width={size} height={size} rx={4 / view.scale} fill="#fff" stroke="#4f7cff" strokeWidth={2 / view.scale} className="sb-handle" />;
          })() : null}
          {/* a group: eight handles on its frame scale everything selected (tahvel audit S5); Shift keeps the proportions */}
          {selectedElements.length > 1 && !moving ? (() => {
            const pad = 6 / view.scale;
            const frame = { x1: selectionBox.x1 - pad, y1: selectionBox.y1 - pad, x2: selectionBox.x2 + pad, y2: selectionBox.y2 + pad };
            const size = (coarse ? 22 : 11) / view.scale;
            return HANDLES.map((key) => {
              const at = handlePoint(frame, key);
              return <rect key={key} data-handle={`g-${key}`} aria-label="Muuda rühma suurust" x={at.x - size / 2} y={at.y - size / 2} width={size} height={size} rx={2.5 / view.scale} fill="#fff" stroke="#4f7cff" strokeWidth={1.5 / view.scale} className="sb-handle" style={{ cursor: `${handleCursor(key)}-resize` }} />;
            });
          })() : null}
        </g> : null}
        {marquee ? <rect className="sb-marquee" x={marquee.x1} y={marquee.y1} width={marquee.x2 - marquee.x1} height={marquee.y2 - marquee.y1} strokeWidth={1 / view.scale} pointerEvents="none" /> : null}
        {pointer && (pointer.pageId || '') === (pageId || '') ? <g className="sb-laser" data-testid="teacher-pointer" pointerEvents="none">
          <circle cx={pointer.x} cy={pointer.y} r={16 / view.scale} className="sb-laser__glow" />
          <circle cx={pointer.x} cy={pointer.y} r={6 / view.scale} className="sb-laser__dot" />
        </g> : null}
      </g>
    </svg>
    {onWorksheet && scrollbar ? <div className="sb-scrollbar" role="scrollbar" aria-label="Kerimine" aria-orientation="vertical" aria-controls="sb-worksheet" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((scrollbar.scrolled / scrollbar.max) * 100)}
      onPointerDown={(event) => {
        if (event.target !== event.currentTarget) return;
        // a click on the rail moves one screen towards it
        const y = event.clientY - event.currentTarget.getBoundingClientRect().top;
        scrollTo(scrollbar.scrolled + (y < scrollbar.top ? -1 : 1) * stageHeight * 0.9);
      }}>
      <span className="sb-scrollbar__thumb" data-testid="worksheet-scroll-thumb" style={{ top: scrollbar.top, height: scrollbar.thumb }}
        onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture?.(event.pointerId); scrollDrag.current = { y: event.clientY, scrolled: scrollbar.scrolled, ratio: scrollbar.max / Math.max(1, scrollbar.track) }; }}
        onPointerMove={(event) => { const drag = scrollDrag.current; if (!drag) return; event.stopPropagation(); scrollTo(drag.scrolled + (event.clientY - drag.y) * drag.ratio); }}
        onPointerUp={() => { scrollDrag.current = null; }} onPointerCancel={() => { scrollDrag.current = null; }} />
    </div> : null}
    {editingElement ? <BoardTextEditor key={editing.session} element={editingElement} session={editing} view={view} colors={room ? ROOM_COLORS : COLORS}
      richRef={richRef} onNode={onEditorNode} onText={onEditorText} onSave={onEditorSave} onWhole={onEditorWhole} /> : null}
    {bookmark ? <BookmarkDialog key={bookmark.element?.id || bookmark.key || `${bookmark.x}:${bookmark.y}`} initial={bookmark.element || null} forStudent={notesStudentId} saving={bookmarkSaving}
      anchor={bookmark.element?.anchor || bookmark.anchor || null} readOnly={Boolean(bookmark.element) && !canEdit(bookmark.element)}
      allowRule={staff} uploadImage={uploadImage} startMode={staff && bookmark.mode === 'rule' ? 'rule' : ''}
      onCancel={() => setBookmark(null)} onSave={saveBookmark} /> : null}
    {ruleCardElement ? <div className="sb-rulecard"><RuleCard rule={ruleCardElement.rule} gov={ruleCardElement.gov} quote={ruleCardElement.anchor?.quote || ''} note={ruleCardElement.text || ''}
      onClose={closeRuleCard} onEdit={canEdit(ruleCardElement) ? editRuleCard : undefined} /></div> : null}
    {selChip && !bookmark ? <button type="button" className="sb-anchor-chip" style={{ left: selChip.left, top: selChip.top }}
      onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); }} onMouseDown={(event) => event.preventDefault()}
      onClick={() => openAnchored(selChip.anchor)}><BookmarkPlus size={14} aria-hidden="true" /> Järjehoidja</button> : null}
    {selectionBox && !moving && !resizing ? <div className="sb-selbar" role="toolbar" aria-label="Valitud" style={{ left: Math.max(8, view.x + selectionBox.x1 * view.scale), top: Math.max(8, view.y + selectionBox.y1 * view.scale - (selectedElements.length > 1 ? 60 : 52)) }}>
      <button type="button" aria-label="Dubleeri" title="Dubleeri (Ctrl+D)" onClick={duplicate}><Copy size={16} /></button>
      <button type="button" aria-label="Kustuta valitud" title="Kustuta (Delete)" onClick={deleteSelection}><Trash2 size={16} /></button>
      {selectedElements.length > 1 ? <>
        <span className="sb-selbar__sep" aria-hidden="true" />
        {ALIGN_BUTTONS.map(([mode, label, Icon]) => <button type="button" key={mode} aria-label={label} title={label} onClick={() => arrange(alignPatches(selectedElements, mode))}><Icon size={16} /></button>)}
        <span className="sb-selbar__sep" aria-hidden="true" />
        <button type="button" aria-label="Jaota rõhtsalt" title={selectedElements.length > 2 ? 'Jaota rõhtsalt: võrdsed vahed' : 'Jaota rõhtsalt: vali vähemalt 3'} disabled={selectedElements.length < 3} onClick={() => arrange(distributePatches(selectedElements, 'x'))}><AlignHorizontalDistributeCenter size={16} /></button>
        <button type="button" aria-label="Jaota püstiselt" title={selectedElements.length > 2 ? 'Jaota püstiselt: võrdsed vahed' : 'Jaota püstiselt: vali vähemalt 3'} disabled={selectedElements.length < 3} onClick={() => arrange(distributePatches(selectedElements, 'y'))}><AlignVerticalDistributeCenter size={16} /></button>
      </> : null}
    </div> : null}
    {ctxMenu ? createPortal(<div className="sb-page-menu sb-ctx" role="menu" aria-label="Tahvli toimingud" style={{ left: ctxMenu.x, top: ctxMenu.y }} onContextMenu={(event) => event.preventDefault()}>
      {selectedElements.length ? <>
        <button type="button" role="menuitem" onClick={() => { setCtxMenu(null); copySelection(); }}>Kopeeri<kbd>{MOD_KEY}C</kbd></button>
        <button type="button" role="menuitem" disabled={!ctxMenu.canPaste} onClick={() => { setCtxMenu(null); pasteHere(ctxMenu.world); }}>Kleebi<kbd>{MOD_KEY}V</kbd></button>
        <button type="button" role="menuitem" onClick={() => { setCtxMenu(null); duplicate(); }}>Dubleeri<kbd>{MOD_KEY}D</kbd></button>
        <button type="button" role="menuitem" className="is-danger" onClick={() => { setCtxMenu(null); deleteSelection(); }}>Kustuta<kbd>Del</kbd></button>
      </> : <button type="button" role="menuitem" disabled={!ctxMenu.canPaste} onClick={() => { setCtxMenu(null); pasteHere(ctxMenu.world); }}>Kleebi<kbd>{MOD_KEY}V</kbd></button>}
      <button type="button" role="menuitem" onClick={() => { setCtxMenu(null); selectAll(); }}>Vali kõik<kbd>{MOD_KEY}A</kbd></button>
    </div>, document.body) : null}
    {ready && lostSheet ? <div className="sb-empty sb-empty--sheet">{lostSheet}</div> : null}
    {ready && !elements.length && !draft && !onWorksheet && !lostSheet ? <div className="sb-empty">{room ? (staff ? 'Tühi tahvel. Lisa materjal nupust „Materjalid” või joonista ja kirjuta — õpilane näeb kõike kohe.' : 'Tühi tahvel. Kui õpetaja lisab materjali, näed seda siin. Võid ka ise joonistada ja kirjutada.') : 'Tühi tahvel: joonista, lisa märkmepaber või tekst. Õpetaja ja õpilane näevad muudatusi kohe.'}</div> : null}
  </div>;

  const ruleButton = staff ? <button type="button" className={ruleSpot ? 'is-active' : ''} aria-label="Grammatikareegel" aria-pressed={Boolean(ruleSpot)} title="Reegel: otsi grammatikareeglit ja pane see ülesande juurde" onClick={toggleRules}><BookOpen size={20} /></button> : null;
  const rulePanel = staff && ruleSpot ? <Suspense fallback={<aside className="gr-panel" aria-label="Reegel tahvlile"><LoadingState inline label="Laen…" /></aside>}>
    <RuleSearchPanel user={user} templates={ruleTemplates} target={ruleSpot.label} placing={rulePlacing} onPlace={placeRule} onClose={() => setRuleSpot(null)} />
  </Suspense> : null;

  if (room) {
    const shapeActive = SHAPES.find(([key]) => key === tool) || SHAPES[0];
    const ShapeIcon = SHAPES.some(([key]) => key === tool) ? shapeActive[2] : Shapes;
    return (
      <div ref={rootRef} className="sb sb--room">
        {pageTabs('sb-room-pages')}
        <BoardLanguageTools dictionaryFor={notesStudentId} user={user} staff={staff} lessonId={lessonId} />
        {stage}
        {error ? <p className="sb-room-error" role="alert">{error}</p> : null}
        {reading ? null : <div className="sb-zoombar" aria-label="Suum">{zoomControls}</div>}
        <div className="sb-dock" role="toolbar" aria-label="Tahvli tööriistad" hidden={reading}>
          {TOOLS.filter(([key]) => [POINTER_TOOL, 'hand'].includes(key)).map(toolButton)}
          {staff && onPointer ? toolButton(LASER_TOOL) : null}
          <span className="sb-dock__group">
            <button type="button" className={SHAPES.some(([key]) => key === tool) ? 'is-active' : ''} aria-label="Kujundid" aria-expanded={shapesOpen} title="Kujundid" onClick={() => setShapesOpen(!shapesOpen)}><ShapeIcon size={20} /></button>
            {shapesOpen ? <span className="sb-dock__menu" role="menu" aria-label="Kujundid">{SHAPES.map(toolButton)}</span> : null}
          </span>
          {TOOLS.filter(([key]) => ['pen', 'marker', 'eraser', 'text', 'note', 'bookmark'].includes(key)).map(toolButton)}
          {ruleButton}
          {uploadImage ? <>
            <input ref={fileInput} className="sr-only" type="file" accept="image/*" aria-label="Lisa pilt tahvlile" onChange={(event) => { pickImage(event.target.files?.[0]); event.target.value = ''; }} />
            <button type="button" aria-label="Pilt" title={staff ? 'Lisa pilt' : 'Lisa foto (nt vihikust)'} disabled={uploading} onClick={() => fileInput.current?.click()}><ImagePlus size={20} /></button>
          </> : null}
          {staff ? <button type="button" className={mediaOpen ? 'is-active' : ''} aria-label="Pildid" aria-pressed={mediaOpen} title="Pildid: otsi ja lohista tahvlile" onClick={() => { setRuleSpot(null); setMediaOpen(!mediaOpen); }}><Images size={20} /></button> : null}
          <button type="button" className={`sb-dock__more ${stylesOpen ? 'is-open' : ''}`} aria-label={stylesOpen ? 'Peida värvid' : 'Näita värve'} aria-pressed={stylesOpen} onClick={() => setStylesOpen(!stylesOpen)}><ChevronDown size={18} /><span className="sb-dock__swatch" style={{ background: activeColor }} aria-hidden="true" /></button>
        </div>
        {staff && mediaOpen ? <Suspense fallback={<aside className="sb-media" aria-label="Pildid"><LoadingState inline className="sb-media__hint" label="Laen…" /></aside>}>
          <MediaSearchPanel onPlace={(item) => placeMedia(item)} onClose={() => setMediaOpen(false)} placing={placing} {...(mediaBank ? { bank: mediaBank } : {})} />
        </Suspense> : null}
        {rulePanel}
        {/* a phone (Live Classroom, owner 2026-12-04): the panel opens as a sheet from below; a tap beside it closes it */}
        {stylesOpen && !reading ? <div className="sb-style-backdrop" aria-hidden="true" onClick={() => setStylesOpen(false)} /> : null}
        {stylesOpen && !reading ? <div className="sb-style" aria-label="Värv ja suurus">
          <div className="sb-style__head"><strong>Värv ja suurus</strong><button type="button" aria-label="Sulge värvid" onClick={() => setStylesOpen(false)}><X size={18} /></button></div>
          <div className="sb-style__colors">{palette.map((value) => <button type="button" key={value} className={`sb-color ${activeColor === value ? 'is-active' : ''}`} style={{ background: value }} aria-label={`Värv ${value}`} aria-pressed={activeColor === value} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseColor(value)} />)}</div>
          <label className="sb-style__width"><span className="sr-only">Joone paksus</span><input type="range" min="1" max="24" value={width} aria-label="Joone paksus" onChange={(event) => pickWidth(Number(event.target.value))} /></label>
          <div className="sb-style__sizes" role="group" aria-label="Suurus">{Object.keys(SIZES).map((key) => <button type="button" key={key} className={size === key ? 'is-active' : ''} aria-pressed={size === key} onMouseDown={(event) => event.preventDefault()} onClick={() => pickSize(key)}>{key}</button>)}</div>
          {fontButtons}
          {onWorksheet || !service.setBackground ? null : <div className="sb-style__paper" role="group" aria-label="Taust">{BACKGROUNDS.map(([key, label]) => <button type="button" key={key} className={paper === key ? 'is-active' : ''} aria-pressed={paper === key} onClick={() => chooseBackground(key)}>{label}</button>)}</div>}
          {staff ? <button type="button" className="sb-style__clear" disabled={!elements.length} onClick={clear}><Trash2 size={14} /> Tühjenda leht</button> : null}
        </div> : null}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="sb">
      {pageTabs('sb-pages')}
      <BoardLanguageTools dictionaryFor={notesStudentId} user={user} staff={staff} lessonId={lessonId} />
      <div className="sb-toolbar" role="toolbar" aria-label="Tahvli tööriistad">
        {TOOLS.map(toolButton)}
        {ruleButton}
        <span className="sb-sep" />
        {palette.map((value) => <button type="button" key={value} className={`sb-color ${activeColor === value ? 'is-active' : ''}`} style={{ background: value }} aria-label={`Värv ${value}`} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseColor(value)} />)}
        {tool === 'text' || editingText() ? <><span className="sb-sep" />{fontButtons}</> : null}
        <span className="sb-sep" />
        {zoomControls}
        {staff ? <Button variant="secondary" disabled={!elements.length} onClick={clear}><Trash2 size={16} /> Tühjenda</Button> : null}
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {stage}
      {rulePanel}
      <p className="sb-hint"><FileText size={14} /> Sama tahvel, mis vanas CRM-is: varem joonistatu on alles. Rattaga suumid, „Liiguta tahvlit” või tühjast kohast lohistades nihutad.</p>
    </div>
  );
}
