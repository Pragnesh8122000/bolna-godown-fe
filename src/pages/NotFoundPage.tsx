import { Link } from 'react-router';
import { L } from '../i18n/L';
import { en } from '../i18n/translate';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFoundPage() {
  usePageTitle(en('notFound'));
  return (
    <section aria-labelledby="h-404">
      <div className="head"><div><h1 id="h-404"><L k="notFound" place="heading" stack /></h1><p>This address is not part of BolStock yet.</p></div></div>
      <Link className="btn" to="/">Go to the first page</Link>
    </section>
  );
}
