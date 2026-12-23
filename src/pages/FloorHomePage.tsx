import { Link } from 'react-router';
import { api } from '../api/endpoints';
import type { InventoryItem } from '../api/types';
import { L } from '../i18n/L';
import { en } from '../i18n/translate';
import { formatCount, formatDate, istDateKey, itemCount } from '../lib/format';
import { useApi } from '../lib/useApi';
import { usePageTitle } from '../lib/usePageTitle';
import { StockFlag } from '../ui/StockFlag';
import { ErrorState, LoadingRows } from '../ui/states';
import { LowStockList } from './parts/LowStockList';

/**
 * Home for roles without metrics:read (floor staff). Built only from the inventory endpoint.
 * Defaulted to the recommended option, not chosen by the user; swap the page in App.tsx to change.
 */
export function FloorHomePage() {
  usePageTitle(en('home'));
  const state = useApi(async (signal) => {
    const [low, expiring] = await Promise.all([api.inventory({ low_stock: true }, signal), api.inventory({ expiring_soon: true }, signal)]);
    return { low, expiring };
  }, []);
  const today = formatDate(istDateKey(new Date().toISOString()));
  return (
    <section aria-labelledby="h-home">
      <div className="head">
        <div>
          <h1 id="h-home">{en('home')}, {today}<span className="hi" lang="hi">आज</span></h1>
          <p>What needs attention on the floor. Open the <Link to="/stock">stock register</Link> for every item.</p>
        </div>
      </div>
      {state.loading && !state.data && <LoadingRows label="Loading today’s stock" />}
      {state.error != null && <ErrorState error={state.error} onRetry={state.reload} what="today’s stock" />}
      {state.data && (
        <div className="grid2">
          <div className="box"><LowStockList items={state.data.low} /></div>
          <div className="box"><ExpiringList items={state.data.expiring} /></div>
        </div>
      )}
    </section>
  );
}

function ExpiringList({ items }: { items: InventoryItem[] }) {
  return (
    <>
      <span className="listcap"><L k="expiringSoon" place="heading" /></span>
      <table className="ledger">
        <caption><L k="expiringSoon" place="heading" /> <small>{itemCount(items.length)}</small></caption>
        {items.length > 0 && (
          <>
            <thead><tr><th scope="col">Item</th><th scope="col">Rack</th><th scope="col">Expiry</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.sku}>
                  <th scope="row"><Link to={`/stock/${encodeURIComponent(i.sku)}`}>{i.item_name}</Link><div className="sku">{i.sku}</div></th>
                  <td className="rk">{i.rack_location}</td><td className="num">{formatDate(i.expiry_date)}</td><td><StockFlag item={{ ...i, is_low_stock: false }} /></td>
                </tr>
              ))}
            </tbody>
          </>
        )}
      </table>
      {items.length === 0 && <p className="m-0 py-2 text-muted">Nothing expires in the next 30 days.</p>}
      <ul className="entries">
        {items.map((i) => (
          <li key={i.sku}><Link className="entry" to={`/stock/${encodeURIComponent(i.sku)}`}>
            <span className="nm">{i.item_name}</span><span className="kp">{formatCount(i.qty_available)} <small>{i.unit}</small></span>
            <span className="sub">{i.sku} · {i.rack_location}</span><span className="sub r">expires {formatDate(i.expiry_date)}</span>
            <span><StockFlag item={{ ...i, is_low_stock: false }} /></span><span />
          </Link></li>
        ))}
      </ul>
    </>
  );
}
