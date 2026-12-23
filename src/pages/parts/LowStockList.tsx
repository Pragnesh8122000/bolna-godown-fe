import { Link } from 'react-router';
import type { InventoryItem } from '../../api/types';
import { L } from '../../i18n/L';
import { formatCount, itemCount } from '../../lib/format';
import { Icon } from '../../ui/Icon';
import { StockFlag } from '../../ui/StockFlag';

/** "At or below reorder level": ruled table on desktop, stacked ledger entries on the phone. */
export function LowStockList({ items, total }: { items: InventoryItem[]; total?: number }) {
  const cap = total === undefined ? itemCount(items.length) : `${formatCount(items.length)} of ${itemCount(total)}`;
  return (
    <>
      <span className="listcap"><L k="lowStock" place="heading" /></span>
      <table className="ledger" data-testid="low-table">
        <caption><L k="lowStock" place="heading" /> <small>{cap}</small></caption>
        {items.length > 0 && (
          <>
            <thead><tr><th scope="col">Item</th><th scope="col">Rack</th><th scope="col" className="n">Available</th><th scope="col" className="n">Reserved</th><th scope="col" className="n">Reorder at</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.sku}>
                  <th scope="row"><Link to={`/stock/${encodeURIComponent(i.sku)}`}>{i.item_name}</Link><div className="sku">{i.sku}</div></th>
                  <td className="rk">{i.rack_location}</td>
                  <td className="n"><span className="flag warn"><Icon name="alert" size={14} />{formatCount(i.qty_available)} {i.unit}</span></td>
                  <td className="n">{formatCount(i.qty_reserved)}</td>
                  <td className="n">{formatCount(i.reorder_level)}</td>
                </tr>
              ))}
            </tbody>
          </>
        )}
      </table>
      {items.length === 0 && <p className="m-0 py-2 text-muted">Nothing is at or below its reorder level.</p>}
      <ul className="entries">
        {items.map((i) => (
          <li key={i.sku}><Link className="entry" to={`/stock/${encodeURIComponent(i.sku)}`}>
            <span className="nm">{i.item_name}</span><span className="kp">{formatCount(i.qty_available)} <small>{i.unit}</small></span>
            <span className="sub">{i.sku} · {i.rack_location}</span><span className="sub r">reorder at {formatCount(i.reorder_level)}</span>
            <span><StockFlag item={i} /></span><span className="sub r">{formatCount(i.qty_reserved)} reserved</span>
          </Link></li>
        ))}
      </ul>
    </>
  );
}
