import { Suspense } from 'react';
import { lazyComponent } from './lazyComponent.js';
import { Navigate } from 'react-router-dom';
import { EmptyState } from '../components/ui/index.js';
import DashboardSkeleton from '../features/dashboard/DashboardSkeleton.jsx';
import { useAuth } from './AuthContext.jsx';
import { hasAnyRole, ROLES } from '../utils/roles.js';

const DashboardPage = lazyComponent(() => import('../features/dashboard/DashboardPage.jsx'));

export default function HomePage() {
  const { user } = useAuth();
  if (hasAnyRole(user.roles, [ROLES.ADMIN, ROLES.TEACHER, ROLES.FINANCE])) return <Suspense fallback={<DashboardSkeleton roles={user.roles} />}><DashboardPage /></Suspense>;
  if (hasAnyRole(user.roles, [ROLES.PARENT])) return <Navigate to="/parent" replace />;
  // a trial learner (docs/PROOVIMOODUL.md) has no student cabinet in the CRM: the trial module lives in its own app
  if (hasAnyRole(user.roles, [ROLES.TRIAL]) && !hasAnyRole(user.roles, [ROLES.STUDENT])) return <div className="page-content"><EmptyState title="Proovimoodul" description="Proovimoodul avaneb KeeleSepa õpirakenduses. Selle kontoga saad sinna sisse logida." /></div>;
  return <Navigate to="/student" replace />;
}
