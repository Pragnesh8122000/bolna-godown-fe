import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '../api/endpoints';
import { useAuth } from '../auth/AuthProvider';
import { can, PERMISSIONS } from '../auth/permissions';
import { L } from '../i18n/L';
import { en, render } from '../i18n/translate';
import type { LabelKey } from '../i18n/labels';
import { formatAmount, formatCount, formatDate, formatPercent, itemCount } from '../lib/format';
import { filterCounts, matchesFilter, parseFilter, STOCK_FILTERS, type StockFilter } from '../lib/stock';
import { useApi } from '../lib/useApi';
import { usePageTitle } from '../lib/usePageTitle';
import { Icon } from '../ui/Icon';
import { StockFlag } from '../ui/StockFlag';
import { EmptyState, ErrorState, LoadingRows } from '../ui/states';

const FILTER_LABEL: Record<StockFilter, LabelKey> = { all: 'all', low: 'lowStockShort', expiring: 'expiringShort' };

function ColHead({ k, className }: { k: LabelKey; className?: string }) {
  return <th scope="col" className={className}><L k={k} place="column" stack /></th>;
}

export function StockPage() {
  usePageTitle(en('stockRegister'));
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const filter = parseFilter(params.get('filter'));
  const [text, setText] = useState(q);

  // Search waits for a pause in typing; the URL keeps search and filter so reload and back work.
  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() === q) return;
      setParams((p) => { const n = new URLSearchParams(p); if (text.trim()) n.set('q', text.trim()); else n.delete('q'); return n; }, { replace: true });
    }, 250);
    return () => clearTimeout(t);
  }, [text, q, setParams]);

  const setFilter = (f: StockFilter) =>
    setParams((p) => { const n = new URLSearchParams(p); if (f === 'all') n.delete('filter'); else n.set('filter', f); return n; }, { replace: true });

  const state = useApi((signal) => api.inventory(q ? { search: q } : {}, signal), [q]);
  const all = state.data ?? [];
  const counts = filterCounts(all);
  const items = all.filter((i) => matchesFilter(i, filter));
  const searchPh = render('search', 'action');

  return (
    <section aria-labelledby="h-inv">
      <div className="head">
        <div>
          <h1 id="h-inv"><L k="stockRegister" place="heading" stack /></h1>
          <p>{state.data ? `${itemCount(all.length)}${q ? ` matching “${q}”` : ''}` : 'Every item in the godown'}{user?.warehouse_name ? ` · ${user.warehouse_name}` : ''}</p>
        </div>
        {can(user, PERMISSIONS.INVENTORY_WRITE) && (
          <div className="acts"><Link className="btn primary" to="/stock/new"><Icon name="plus" /><span><L k="addItem" place="action" /></span></Link></div>
        )}
      </div>

      <div className="tools">
        <label className="search">
          <Icon name="search" />
          <span className="sr-only">Search item or SKU</span>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)}
            placeholder={`Search item or SKU${searchPh.secondary ? ` · ${searchPh.secondary}` : ''}`} />
        </label>
        <div className="seg" role="group" aria-label="Filter">
          {STOCK_FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} data-filter={f}>
              <span className="seg-label">
                <span>{en(FILTER_LABEL[f])}{state.data ? <span className="num"> {counts[f]}</span> : null}</span>
                {render(FILTER_LABEL[f], 'action').secondary && <span className="hi" lang="hi">{render(FILTER_LABEL[f], 'action').secondary}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {state.loading && !state.data && <LoadingRows rows={8} label="Loading the stock register" />}
      {state.error != null && <ErrorState error={state.error} onRetry={state.reload} what="the stock register" />}
      {state.data && items.length === 0 && (
        <EmptyState action={(q || filter !== 'all') ? <button type="button" className="btn" onClick={() => { setText(''); setParams({}, { replace: true }); }}>Clear search and filter</button> : undefined}>
          {q || filter !== 'all' ? 'No items match this search and filter.' : 'The register is empty. Items added here appear in this list.'}
        </EmptyState>
      )}

      {state.data && items.length > 0 && (
        <>
          <div className="tablewrap" tabIndex={0} role="region" aria-label="Stock register table">
            <table className="ledger inv" data-testid="stock-table">
              <thead><tr>
                <th scope="col">SKU</th><ColHead k="item" /><ColHead k="rack" /><ColHead k="available" className="n" />
                <th scope="col" className="n">Reserved</th><th scope="col" className="n">Sellable</th><ColHead k="reorderAt" className="n" />
                <th scope="col">Unit</th><ColHead k="rate" className="n amt" /><th scope="col" className="n">GST</th><th scope="col">Expiry</th><ColHead k="status" />
              </tr></thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.sku} className={i.is_low_stock ? 'low' : undefined}>
                    <td className="sku">{i.sku}</td>
                    <th scope="row"><Link to={`/stock/${encodeURIComponent(i.sku)}`}>{i.item_name}</Link></th>
                    <td className="rk">{i.rack_location}</td>
                    <td className="n"><b>{formatCount(i.qty_available)}</b></td><td className="n">{formatCount(i.qty_reserved)}</td>
                    <td className="n">{formatCount(i.qty_sellable)}</td><td className="n">{formatCount(i.reorder_level)}</td><td>{i.unit}</td>
                    <td className="n amt">{formatAmount(i.unit_price) ?? '–'}</td><td className="n">{formatPercent(i.gst_percent)}</td>
                    <td className="num">{formatDate(i.expiry_date)}</td><td><StockFlag item={i} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="entries" aria-label="Stock register" data-testid="stock-entries">
            {items.map((i) => (
              <li key={i.sku}><Link className="entry" to={`/stock/${encodeURIComponent(i.sku)}`}>
                <span className="nm">{i.item_name}</span><span className="kp">{formatCount(i.qty_available)} <small>{i.unit}</small></span>
                <span className="sub">{i.sku} · {i.rack_location}</span><span className="sub r">reorder at {formatCount(i.reorder_level)}</span>
                <span><StockFlag item={i} /></span><span className="sub r">₹{formatAmount(i.unit_price)} + {formatPercent(i.gst_percent)}</span>
              </Link></li>
            ))}
          </ul>
          <p className="scope">Rate is the selling price before GST. Low stock = available at or below reorder level. Select an item to open it.</p>
        </>
      )}
    </section>
  );
}
