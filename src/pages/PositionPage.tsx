import { Link } from 'react-router';
import { api } from '../api/endpoints';
import type { Dashboard, DocumentTotal, InventoryItem } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { can, PERMISSIONS } from '../auth/permissions';
import { L } from '../i18n/L';
import { en } from '../i18n/translate';
import { formatAmount, formatCount, formatDate, formatDateTimeIST, formatTimeIST, istDateKey, sumMoney } from '../lib/format';
import { actionLabel } from '../lib/stock';
import { useApi } from '../lib/useApi';
import { usePageTitle } from '../lib/usePageTitle';
import { Icon } from '../ui/Icon';
import { ErrorState, LoadingRows } from '../ui/states';
import { LowStockList } from './parts/LowStockList';

interface PositionData { d: Dashboard; low: InventoryItem[]; drafts: DocumentTotal[]; pos: DocumentTotal[] }

const amt = (t: string | null | undefined) => formatAmount(t) ?? '–';

function Row({ head, count, amount }: { head: string; count?: number | string; amount?: string }) {
  return (
    <tr>
      <th scope="row">{head}</th>
      <td className="n cnt">{count === undefined ? '' : typeof count === 'number' ? formatCount(count) : count}</td>
      <td className="n amt">{amount ?? ''}</td>
    </tr>
  );
}

function StmtHead() {
  return <thead><tr><th scope="col">Head</th><th scope="col" className="n">Count</th><th scope="col" className="n amt">Amount ₹</th></tr></thead>;
}

export function PositionPage() {
  usePageTitle(en('position'));
  const { user } = useAuth();
  const state = useApi<PositionData>(async (signal) => {
    const [d, low, drafts, pos] = await Promise.all([
      api.dashboard(signal), api.inventory({ low_stock: true }, signal), api.draftInvoices(signal), api.openPurchaseOrders(signal),
    ]);
    return { d, low, drafts, pos };
  }, []);

  const d = state.data?.d;
  const day = d ? formatDate(istDateKey(d.generated_at)) : null;

  return (
    <section aria-labelledby="h-dash">
      <div className="head">
        <div>
          <h1 id="h-dash">
            {en('positionToday')}{day ? ` ${day}` : ''}
            <span className="hi" lang="hi">आज की स्थिति</span>
          </h1>
          <p>Figures from the stock register and invoices.{d && ` Updated ${formatTimeIST(d.generated_at)} IST.`}</p>
        </div>
        {can(user, PERMISSIONS.INVENTORY_WRITE) && (
          <div className="acts"><Link className="btn primary" to="/stock/new"><Icon name="plus" /><span><L k="addItem" place="action" /></span></Link></div>
        )}
      </div>

      {state.loading && !state.data && <LoadingRows rows={8} label="Loading the position" />}
      {state.error != null && <ErrorState error={state.error} onRetry={state.reload} what="the position" />}

      {state.data && d && (
        <>
          <div className="statement">
            <table className="ledger stmt" data-testid="stmt-stock">
              <caption><L k="stock" place="heading" /></caption>
              <StmtHead />
              <tbody>
                <Row head="Items on the register" count={d.total_skus} />
                <Row head="At or below reorder level" count={d.low_stock_count} />
                <Row head="Expiring within 30 days" count={d.expiring_soon_count} />
                <Row head="Expired" count={d.expired_count} />
                <Row head="Stock value at selling price" amount={amt(d.total_inventory_value)} />
              </tbody>
            </table>
            <table className="ledger stmt" data-testid="stmt-money">
              <caption><L k="money" place="heading" /></caption>
              <StmtHead />
              <tbody>
                <Row head="Billed, final invoices" count={d.final_invoice_count} amount={amt(d.total_finalized_revenue)} />
                <Row head="Draft invoices waiting" count={d.draft_invoice_count} amount={amt(sumMoney(state.data.drafts.map((x) => x.total)))} />
                <Row head="Overdue from customers" count={d.overdue_customer_count} amount={amt(d.overdue_receivables)} />
                <Row head="Open purchase orders" count={d.open_purchase_orders} amount={amt(sumMoney(state.data.pos.map((x) => x.total)))} />
              </tbody>
            </table>
          </div>

          <div className="grid2">
            <div className="box">
              <LowStockList items={state.data.low} total={d.total_skus} />
              <div className="foot"><span>Reserved stock still counts as available here.</span></div>
            </div>
            <CallLog d={d} />
          </div>
        </>
      )}
    </section>
  );
}

function CallLog({ d }: { d: Dashboard }) {
  const calls = d.recent_voice_tool_calls.slice(0, 5);
  const result = (ok: boolean) => ok
    ? <span className="flag ok"><Icon name="check" size={14} />Done</span>
    : <span className="flag bad"><Icon name="cross" size={14} />Failed</span>;
  const health = `${formatCount(d.voice_tool_call_count)} agent actions logged · API ${formatCount(d.http_request_count)} requests, avg ${d.average_api_latency_ms} ms, p95 ${d.p95_api_latency_ms} ms, ${(d.error_rate * 100).toFixed(1)}% errors`;
  return (
    <div className="box">
      <span className="listcap"><L k="agentCallLog" place="heading" /></span>
      {calls.length === 0 ? (
        <>
          <table className="ledger"><caption><L k="agentCallLog" place="heading" /></caption></table>
          <p className="m-0 py-2 text-muted" data-testid="calls-empty">No agent calls logged yet. Calls made to the Bolna agent appear here.</p>
        </>
      ) : (
        <>
          <table className="ledger">
            <caption><L k="agentCallLog" place="heading" /></caption>
            <thead><tr><th scope="col">Time</th><th scope="col">What happened</th><th scope="col">Caller</th><th scope="col">Result</th></tr></thead>
            <tbody>
              {calls.map((c, i) => (
                <tr key={i}><td className="num">{formatDateTimeIST(c.created_at)}</td><td>{actionLabel(c.action)}</td><td className="sku">{c.caller_phone ?? '–'}</td><td>{result(c.success)}</td></tr>
              ))}
            </tbody>
          </table>
          <ul className="entries">
            {calls.map((c, i) => (
              <li key={i}><div className="entry" style={{ minHeight: 0 }}>
                <span className="nm" style={{ fontSize: 16 }}>{actionLabel(c.action)}</span><span className="r">{result(c.success)}</span>
                <span className="sub">{formatDateTimeIST(c.created_at)} · {c.caller_phone ?? '–'}</span><span />
              </div></li>
            ))}
          </ul>
        </>
      )}
      <div className="foot"><span data-testid="health">{health}</span></div>
    </div>
  );
}
