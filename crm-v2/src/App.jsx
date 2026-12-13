import AppRoutes from './app/routes.jsx';
import ConfirmHost from './components/ui/ConfirmHost.jsx';
import LessonNoteHost from './features/calendar/LessonNoteHost.jsx';

export default function App() {
  return <><AppRoutes /><ConfirmHost /><LessonNoteHost /></>;
}
