import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import { L } from '../i18n/L';
import { Icon } from './Icon';

/** Skeleton rows in the ledger's shape while data loads. */
export function LoadingRows({ rows = 5, label }: { rows?: number; label: string }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-3 py-2">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_80px] gap-4 border-b border-rule pb-3" aria-hidden="true">
          <div className="skeleton" style={{ width: `${60 + ((i * 13) % 30)}%` }} />
          <div className="skeleton" />
        </div>
      ))}
    </div>
  );
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return 'Something went wrong.';
}

export function ErrorState({ error, onRetry, what }: { error: unknown; onRetry?: () => void; what: string }) {
  if (error instanceof ApiError && error.status === 403) return <NoAccess />;
  return (
    <div role="alert" className="notice bad items-center flex-wrap">
      <Icon name="alert" />
      <span className="flex-1 min-w-[12rem]">Could not load {what}. {errorMessage(error)}</span>
      {onRetry && <button type="button" className="btn" onClick={onRetry}><span><L k="retry" place="action" /></span></button>}
    </div>
  );
}

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="notice flex-wrap items-center">
      <span className="flex-1 min-w-[12rem]">{children}</span>
      {action}
    </div>
  );
}

export function NoAccess() {
  return (
    <div role="alert" className="notice items-start">
      <Icon name="lock" />
      <div>
        <b><L k="noAccess" place="heading" /></b>
        <p className="m-0 mt-1 text-muted">Your role does not include this. Ask the owner if you need it.</p>
      </div>
    </div>
  );
}
