import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { NewItem } from '../api/types';
import { L } from '../i18n/L';
import { en } from '../i18n/translate';
import { usePageTitle } from '../lib/usePageTitle';
import { Icon } from '../ui/Icon';

type Field = 'sku' | 'item_name' | 'category' | 'qty_available' | 'qty_reserved' | 'reorder_level' | 'unit' | 'rack_location' | 'unit_price' | 'gst_percent' | 'expiry_date';
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const GST_RATES = ['0', '5', '12', '18', '28'];
const EMPTY: Values = { sku: '', item_name: '', category: '', qty_available: '', qty_reserved: '0', reorder_level: '', unit: '', rack_location: '', unit_price: '', gst_percent: '18', expiry_date: '' };
const ORDER: Field[] = ['sku', 'item_name', 'category', 'qty_available', 'qty_reserved', 'reorder_level', 'unit', 'rack_location', 'unit_price', 'gst_percent', 'expiry_date'];
const WHOLE = /^\d+$/;

/** Same rules as the server, checked first so people see mistakes before sending. The server still decides. */
export function validateNewItem(v: Values): Errors {
  const e: Errors = {};
  const sku = v.sku.trim();
  if (!sku) e.sku = 'Enter a SKU.';
  else if (!/^[A-Za-z0-9._-]{1,40}$/.test(sku)) e.sku = 'Use only letters, digits, dot, dash and underscore (up to 40).';
  if (!v.item_name.trim()) e.item_name = 'Enter the item name.';
  if (!WHOLE.test(v.qty_available.trim())) e.qty_available = 'Enter a whole number, 0 or more.';
  if (!WHOLE.test(v.qty_reserved.trim() || '0')) e.qty_reserved = 'Enter a whole number, 0 or more.';
  else if (!e.qty_available && Number(v.qty_reserved || 0) > Number(v.qty_available)) e.qty_reserved = 'Reserved cannot be more than available.';
  if (!WHOLE.test(v.reorder_level.trim())) e.reorder_level = 'Enter a whole number, 0 or more.';
  if (!v.unit.trim()) e.unit = 'Enter the unit, such as bag or carton.';
  if (!v.rack_location.trim()) e.rack_location = 'Enter the rack, such as A-01.';
  if (!/^\d+(\.\d{1,2})?$/.test(v.unit_price.trim())) e.unit_price = 'Enter an amount in rupees, up to 2 decimals, such as 1200 or 85.50.';
  if (!GST_RATES.includes(v.gst_percent)) e.gst_percent = 'Choose a GST rate.';
  return e;
}

function toBody(v: Values): NewItem {
  return {
    sku: v.sku.trim().toUpperCase(),
    item_name: v.item_name.trim(),
    ...(v.category.trim() ? { category: v.category.trim() } : {}),
    qty_available: Number(v.qty_available),
    qty_reserved: Number(v.qty_reserved || 0),
    reorder_level: Number(v.reorder_level),
    unit: v.unit.trim(),
    rack_location: v.rack_location.trim(),
    unit_price: v.unit_price.trim(),
    gst_percent: Number(v.gst_percent),
    expiry_date: v.expiry_date || null,
  };
}

export function AddItemPage() {
  usePageTitle(en('addItem'));
  const navigate = useNavigate();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const focusFirst = (errs: Errors) => {
    const f = ORDER.find((k) => errs[k]);
    if (f) requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`#f-${f}`)?.focus());
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (busy) return;
    const errs = validateNewItem(values);
    setErrors(errs);
    setFormError(null);
    if (Object.keys(errs).length) { focusFirst(errs); return; }
    setBusy(true);
    try {
      const created = await api.addItem(toBody(values));
      navigate(`/stock/${encodeURIComponent(created.sku)}`, { replace: true, state: { added: true } });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const e2 = { sku: 'An item with this SKU is already on the register.' };
        setErrors(e2); focusFirst(e2);
      } else if (err instanceof ApiError && err.field && (ORDER as string[]).includes(err.field)) {
        const e2 = { [err.field]: err.message } as Errors;
        setErrors(e2); focusFirst(e2);
      } else {
        setFormError(err instanceof ApiError ? err.message : 'Could not save the item. Try again.');
      }
      setBusy(false);
    }
  }

  const set = (k: Field) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const input = (k: Field, label: ReactNode, opts: { required?: boolean; hint?: string; type?: string; inputMode?: 'numeric' | 'decimal' | 'text'; wide?: boolean; autoCap?: boolean } = {}) => {
    const hintId = opts.hint ? `h-${k}` : undefined;
    const errId = errors[k] ? `e-${k}` : undefined;
    return (
      <div className={`field${opts.wide ? ' wide' : ''}`}>
        <label htmlFor={`f-${k}`}>{label}{opts.required ? <span className="req">required</span> : <span className="req">optional</span>}</label>
        <input id={`f-${k}`} name={k} type={opts.type ?? 'text'} inputMode={opts.inputMode} value={values[k]} onChange={set(k)}
          aria-invalid={errors[k] ? true : undefined} aria-describedby={[hintId, errId].filter(Boolean).join(' ') || undefined}
          required={opts.required} autoCapitalize={opts.autoCap ? 'characters' : undefined} />
        {opts.hint && <span id={hintId} className="hint">{opts.hint}</span>}
        {errors[k] && <span id={errId} className="err"><Icon name="alert" size={14} />{errors[k]}</span>}
      </div>
    );
  };

  return (
    <section aria-labelledby="h-add">
      <div className="mb-3"><Link className="btn" to="/stock"><Icon name="back" /><span><L k="back" place="action" /></span></Link></div>
      <div className="head">
        <div>
          <h1 id="h-add"><L k="addItem" place="heading" stack /></h1>
          <p>Adds a new line to the stock register. To change stock of an existing item, log a movement instead.</p>
        </div>
      </div>
      {formError && <div role="alert" className="notice bad mb-4"><Icon name="alert" />{formError}</div>}
      {Object.keys(errors).length > 0 && <p className="sr-only" role="alert">Some fields need fixing.</p>}
      <form ref={formRef} onSubmit={onSubmit} noValidate className="form-grid">
        {input('sku', 'SKU', { required: true, hint: 'Letters, digits, dot, dash, underscore. Saved in capitals.', autoCap: true })}
        {input('item_name', <L k="item" place="column" />, { required: true })}
        {input('category', 'Category')}
        {input('rack_location', <L k="rack" place="column" />, { required: true, hint: 'Such as A-01' })}
        {input('qty_available', <L k="available" place="column" />, { required: true, inputMode: 'numeric' })}
        {input('qty_reserved', 'Reserved for orders', { inputMode: 'numeric', hint: 'Cannot be more than available' })}
        {input('reorder_level', <L k="reorderAt" place="column" />, { required: true, inputMode: 'numeric' })}
        {input('unit', 'Unit', { required: true, hint: 'Such as bag, carton, litre' })}
        {input('unit_price', 'Rate before GST, ₹', { required: true, inputMode: 'decimal' })}
        <div className="field">
          <label htmlFor="f-gst_percent">GST rate<span className="req">required</span></label>
          <select id="f-gst_percent" name="gst_percent" value={values.gst_percent} onChange={set('gst_percent')} aria-invalid={errors.gst_percent ? true : undefined}>
            {GST_RATES.map((r) => <option key={r} value={r}>{r}%</option>)}
          </select>
          {errors.gst_percent && <span className="err"><Icon name="alert" size={14} />{errors.gst_percent}</span>}
        </div>
        {input('expiry_date', 'Expiry date', { type: 'date', hint: 'Leave empty if it does not expire' })}
        <div className="wide flex gap-2 flex-wrap pt-2">
          <button type="submit" className="btn primary big" disabled={busy}>{busy ? 'Saving…' : <span><L k="save" place="action" /></span>}</button>
          <Link className="btn big" to="/stock"><span><L k="cancel" place="action" /></span></Link>
        </div>
      </form>
    </section>
  );
}
