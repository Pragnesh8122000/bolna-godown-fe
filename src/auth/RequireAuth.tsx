import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from './AuthProvider';
import { can, type Permission } from './permissions';
import { NoAccess } from '../ui/states';

/** Sends signed-out people to sign in, and keeps where they were going. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, ended } = useAuth();
  const location = useLocation();
  if (status === 'restoring') {
    return (
      <div role="status" aria-live="polite" className="grid min-h-dvh place-items-center text-muted">
        Checking your session…
      </div>
    );
  }
  if (status === 'signedOut') return <Navigate to="/sign-in" replace state={ended === 'signedOut' ? null : { from: location.pathname + location.search }} />;
  return <>{children}</>;
}

/** Shows the no-access state when the signed-in role lacks the permission. The server still checks. */
export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { user } = useAuth();
  if (!can(user, permission)) return <NoAccess />;
  return <>{children}</>;
}
