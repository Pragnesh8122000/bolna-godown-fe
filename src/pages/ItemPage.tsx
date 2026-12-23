import { Link, useParams } from 'react-router';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { Movement } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { L } from '../i18n/L';
import { formatAmount, formatCount, formatDate, formatDateTimeIST, formatPercent } from '../lib/format';
import { MOVEMENT_LABEL, SOURCE_LABEL } from '../lib/stock';
import { useApi } from '../lib/useApi';
import { usePageTitle } from '../lib/usePageTitle';
import { Icon } from '../ui/Icon';
import { StockFlag } from '../ui/StockFlag';
import { EmptyState, ErrorState, LoadingRows } from '../ui/states';

function signedQty(m: Movement): string {
  const n = formatCount(m.qty);
  if (m.type === 'INWARD') return `+${n}`;
  if (m.type === 'DAMAGE' || m.type === 'SALE') return `−${n}`;
  return n;
}
function where(m: Movement): string {
  if (m.from_location && m.to_location) return `${m.from_location} → ${m.to_location}`;
  return m.to_location ?? m.from_location ?? '–';
}

export function ItemPage() {
  const { sku = '' } = useParams();
  const { user } = useAuth();
  const state = useApi((signal) => api.item(sku, signal), [sku]);
  const item = state.data;
  usePageTitle(item?.item_name ?? sku);
  const by = (m: Movement) => (m.performed_by === user?.id ? 'You' : 'Another staff member');

  const back = <Link className="btn" to="/stock"><Icon name="back" /><span><L k="back" place="action" /></span></Link>;

  if (state.loading && !item) return <><div className="mb-4">{back}</div><LoadingRows rows={6} label="Loading the item" /></>;
  if (state.error instanceof ApiError && state.error.status === 404) {
    return (
      <section aria-labelledby="h-item">
        <div className="head"><div><h1 id="h-item">No item with SKU {sku}</h1><p>It may have been typed wrong, or not added yet.</p></div></div>
        {back}
      </section>
    );
  }
  if (state.error != null || !item) return <><div className="mb-4">{back}</div><ErrorState error={state.error} onRetry={state.reload} what="this item" /></>;

  const facts: Array<[string, string]> = [
    ['SKU', item.sku], ['Rack', item.rack_location], ['Category', item.category ?? '–'], ['HSN code', item.hsn_code ?? '–'],
    ['Unit', item.unit], ['Rate before GST', `₹${formatAmount(item.unit_price) ?? '–'}`], ['GST', formatPercent(item.gst_percent)],
    ['Expiry', formatDate(item.expiry_date)], ['Last updated', `${formatDateTimeIST(item.updated_at)} IST`],
  ];
  const moves = item.recent_movements;

  return (
    <section aria-labelledby="h-item">
      <div className="mb-3">{back}</div>
      <div className="head">
        <div>
          <h1 id="h-item">{item.item_name}</h1>
          <p className="flex items-center gap-2 flex-wrap"><span className="sku">{item.sku}</span><StockFlag item={item} /></p>
        </div>
      </div>
      <div className="detail-grid grid gap-5" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr)' }}>
        <div className="box">
          <table className="ledger stmt" data-testid="item-qty">
            <caption>Quantity <small>in {item.unit}</small></caption>
            <tbody>
              <tr><th scope="row"><L k="available" place="column" /></th><td className="n amt">{formatCount(item.qty_available)}</td></tr>
              <tr><th scope="row">Reserved for orders</th><td className="n amt">{formatCount(item.qty_reserved)}</td></tr>
              <tr><th scope="row">Sellable</th><td className="n amt">{formatCount(item.qty_sellable)}</td></tr>
              <tr><th scope="row"><L k="reorderAt" place="column" /></th><td className="n amt">{formatCount(item.reorder_level)}</td></tr>
            </tbody>
          </table>
          <dl className="facts">
            {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        <div className="box">
          <span className="listcap"><L k="recentMovements" place="heading" /></span>
          {moves.length === 0 ? (
            <>
              <table className="ledger"><caption><L k="recentMovements" place="heading" /></caption></table>
              <EmptyState>No movements recorded for this item yet.</EmptyState>
            </>
          ) : (
            <>
              <table className="ledger" data-testid="moves-table">
                <caption><L k="recentMovements" place="heading" /> <small>times in IST</small></caption>
                <thead><tr><th scope="col">When</th><th scope="col">Type</th><th scope="col" className="n">Qty</th><th scope="col">Where</th><th scope="col">Note</th><th scope="col">By</th><th scope="col">Via</th></tr></thead>
                <tbody>
                  {moves.map((m) => (
                    <tr key={m.id}>
                      <td className="num whitespace-nowrap">{formatDateTimeIST(m.created_at)}</td><td>{MOVEMENT_LABEL[m.type] ?? m.type}</td>
                      <td className="n">{signedQty(m)}</td><td className="rk">{where(m)}</td><td>{m.reason ?? m.reference ?? '–'}</td>
                      <td>{by(m)}</td><td>{SOURCE_LABEL[m.source] ?? m.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul className="entries">
                {moves.map((m) => (
                  <li key={m.id}><div className="entry">
                    <span className="nm">{MOVEMENT_LABEL[m.type] ?? m.type}</span><span className="kp">{signedQty(m)} <small>{item.unit}</small></span>
                    <span className="sub">{formatDateTimeIST(m.created_at)} IST · {where(m)}</span><span className="sub r">{SOURCE_LABEL[m.source] ?? m.source}</span>
                    <span className="sub">{by(m)}{m.reason || m.reference ? ` · ${m.reason ?? m.reference}` : ''}</span><span />
                  </div></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
