import type { InventoryItem } from '../api/types';
import { render } from '../i18n/translate';
import type { LabelKey } from '../i18n/labels';
import { Icon, type IconName } from './Icon';

function Word({ k, prefix }: { k: LabelKey; prefix?: string }) {
  const r = render(k, 'status');
  return (
    <span>
      {prefix}{r.primary}
      {r.secondary && <> <span className="hiw" lang="hi">{r.secondary}</span></>}
    </span>
  );
}

/** Stock status: always an icon and a word, never colour alone. */
export function StockFlag({ item }: { item: Pick<InventoryItem, 'is_low_stock' | 'is_expiring_soon' | 'days_to_expiry'> }) {
  let cls = 'ok', icon: IconName = 'check', word = <Word k="ok" />;
  if (item.is_low_stock) {
    cls = 'warn'; icon = 'alert'; word = <Word k="reorder" />;
  } else if (item.days_to_expiry !== null && item.days_to_expiry < 0) {
    cls = 'bad'; icon = 'cross'; word = <Word k="expired" />;
  } else if (item.is_expiring_soon) {
    cls = 'soon'; icon = 'clock'; word = <Word k="daysLeft" prefix={`${item.days_to_expiry} `} />;
  }
  return <span className={`flag ${cls}`}><Icon name={icon} size={14} />{word}</span>;
}
