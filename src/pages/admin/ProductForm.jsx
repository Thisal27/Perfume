import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FormField from '../../components/auth/FormField';
import Button from '../../components/ui/Button';
import ProductImage from '../../components/product/ProductImage';
import { ArrowLeftIcon } from '../../components/ui/Icons';
import { BOTTLE_SIZES, BRANDS, CATEGORIES, GENDERS, PRODUCT_TYPES, sizeLabel } from '../../data/products';
import { deleteProduct, getAdminProducts, saveProduct, uploadImage } from '../../services/adminService';
import { ErrorNote, Loading, panel } from './adminUi';

const EMPTY = {
  name: '',
  brand: '',
  type: 'EDP',
  category: '',
  gender: 'Unisex',
  image: '',
  shortDescription: '',
  description: '',
  notes: { top: '', heart: '', base: '' },
  featured: false,
  bestSeller: false,
  inStock: true,
};

// One row per bottle size: { on, price }. Standard sizes start ticked for new products.
const sizeRows = (sizes) =>
  Object.fromEntries(
    BOTTLE_SIZES.map((b) => {
      const found = sizes?.find((s) => s.ml === b.ml);
      return [b.ml, { on: sizes ? !!found : b.standard, price: found ? String(found.price) : '' }];
    }),
  );

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-gold ${
          checked ? 'border-gold bg-gold/80' : 'border-line bg-ink'
        }`}
      >
        <span className={`h-4.5 w-4.5 rounded-full transition-transform ${checked ? 'translate-x-5 bg-ink' : 'bg-mist/60'}`} />
      </span>
      <span>
        <span className="block text-sm text-ivory">{label}</span>
        {hint && <span className="block text-xs text-mist">{hint}</span>}
      </span>
    </label>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [values, setValues] = useState(editing ? null : EMPTY);
  const [sizes, setSizes] = useState(sizeRows(editing ? [] : null));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!editing) return;
    getAdminProducts().then(
      (list) => {
        const p = list.find((x) => x.id === id);
        if (!p) return setFormError('This product no longer exists.');
        setValues({
          ...EMPTY,
          ...p,
          notes: { top: p.notes.top.join(', '), heart: p.notes.heart.join(', '), base: p.notes.base.join(', ') },
        });
        setSizes(sizeRows(p.sizes));
      },
      (e) => setFormError(e.message),
    );
  }, [editing, id]);

  if (!values) return formError ? <ErrorNote>{formError}</ErrorNote> : <Loading />;

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors(({ [field]: _, ...rest }) => rest);
  };
  const setNote = (layer) => (e) => setValues((v) => ({ ...v, notes: { ...v.notes, [layer]: e.target.value } }));
  const setSize = (ml, patch) => {
    setSizes((s) => ({ ...s, [ml]: { ...s[ml], ...patch } }));
    setErrors(({ sizes: _, ...rest }) => rest);
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setErrors(({ image: _, ...rest }) => rest);
    try {
      const url = await uploadImage(file);
      setValues((v) => ({ ...v, image: url }));
    } catch (err) {
      setErrors((x) => ({ ...x, image: err.message }));
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const chosen = BOTTLE_SIZES.filter((b) => sizes[b.ml].on).map((b) => ({ ml: b.ml, price: Number(sizes[b.ml].price) }));
    const found = {};
    if (!values.name.trim()) found.name = 'Please enter the perfume name.';
    if (!values.brand.trim()) found.brand = 'Please enter the brand.';
    if (!values.category) found.category = 'Choose a fragrance family.';
    if (!values.image) found.image = 'Please add a product image.';
    if (!chosen.length) found.sizes = 'Tick at least one bottle size.';
    else if (chosen.some((s) => !(s.price > 0))) found.sizes = 'Enter a price for every ticked size.';
    else if (chosen.some((s) => s.price > 1_000_000)) found.sizes = 'A price looks too high (max LKR 1,000,000). Please check it.';
    setErrors(found);
    if (Object.keys(found).length) return;

    const split = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
    const payload = {
      ...values,
      sizes: chosen,
      notes: { top: split(values.notes.top), heart: split(values.notes.heart), base: split(values.notes.base) },
    };
    setSaving(true);
    try {
      const saved = await saveProduct(editing ? id : null, payload);
      navigate('/admin/products', { state: { notice: `${saved.name} was ${editing ? 'updated' : 'added'}.` } });
    } catch (err) {
      if (err.field) setErrors({ [err.field]: err.message });
      setFormError(err.message);
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!window.confirm(`Delete ${values.brand} ${values.name}? This cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      navigate('/admin/products', { state: { notice: `${values.name} was deleted.` } });
    } catch (err) {
      setFormError(err.message);
    }
  };

  const select = (field, options, placeholder) => (
    <>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-[11px] tracking-[0.25em] text-gold uppercase hover:text-gold-light">
          <ArrowLeftIcon className="h-4 w-4" /> All products
        </Link>
        <h2 className="font-serif text-3xl text-ivory">{editing ? `Edit ${values.name}` : 'Add a perfume'}</h2>
      </div>

      {formError && <ErrorNote>{formError}</ErrorNote>}

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          {/* Details */}
          <fieldset className={`${panel} grid gap-6 p-6 sm:grid-cols-2 sm:p-8`}>
            <legend className="sr-only">Details</legend>
            <FormField label="Perfume name" value={values.name} onChange={set('name')} error={errors.name} placeholder="Khamrah" />
            <FormField label="Brand" value={values.brand} onChange={set('brand')} error={errors.brand} placeholder="Lattafa" list="brand-options" />
            <datalist id="brand-options">
              {BRANDS.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
            <FormField as="select" label="Concentration" value={values.type} onChange={set('type')} error={errors.type}>
              {select('type', PRODUCT_TYPES)}
            </FormField>
            <FormField as="select" label="For" value={values.gender} onChange={set('gender')} error={errors.gender}>
              {select('gender', GENDERS)}
            </FormField>
            <FormField
              as="select"
              label="Fragrance family"
              value={values.category}
              onChange={set('category')}
              error={errors.category}
              className="sm:col-span-2"
            >
              {select('category', CATEGORIES, 'Choose…')}
            </FormField>
            <FormField
              label="Short description"
              value={values.shortDescription}
              onChange={set('shortDescription')}
              hint="One line for product cards. Leave empty to use the first sentence below."
              className="sm:col-span-2"
            />
            <FormField as="textarea" label="Description" value={values.description} onChange={set('description')} rows={5} className="sm:col-span-2" />
          </fieldset>

          {/* Sizes & prices */}
          <fieldset className={`${panel} p-6 sm:p-8`}>
            <legend className="sr-only">Bottle sizes and prices</legend>
            <h3 className="font-serif text-2xl text-ivory">Bottle sizes &amp; prices</h3>
            <p className="mt-1 text-sm text-mist">Tick the sizes you sell and enter each price in LKR.</p>
            <ul className="mt-6 space-y-3">
              {BOTTLE_SIZES.map((b) => {
                const row = sizes[b.ml];
                return (
                  <li
                    key={b.ml}
                    className={`flex flex-wrap items-center gap-4 rounded-xl border px-4 py-3 transition-colors ${row.on ? 'border-gold/50 bg-gold/[0.04]' : 'border-line'}`}
                  >
                    <label className="flex min-w-40 flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={row.on}
                        onChange={(e) => setSize(b.ml, { on: e.target.checked })}
                        className="h-4 w-4 accent-[#c9a96e]"
                      />
                      <span className="font-serif text-2xl text-ivory">{b.ml}ml</span>
                      <span className="text-xs text-mist">
                        {sizeLabel(b.ml)}
                        {!b.standard && ' · optional'}
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <span className="text-xs text-mist">LKR</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="50"
                        value={row.price}
                        disabled={!row.on}
                        onChange={(e) => setSize(b.ml, { price: e.target.value })}
                        aria-label={`Price for ${b.ml}ml`}
                        placeholder="0"
                        className="w-32 rounded-xl border border-line bg-ink/40 px-3 py-2 text-right text-ivory focus:border-gold focus:outline-none disabled:opacity-30"
                      />
                    </label>
                  </li>
                );
              })}
            </ul>
            {errors.sizes && <p className="mt-3 text-xs text-red-300">{errors.sizes}</p>}
          </fieldset>

          {/* Notes */}
          <fieldset className={`${panel} grid gap-6 p-6 sm:grid-cols-3 sm:p-8`}>
            <legend className="sr-only">Fragrance notes</legend>
            <h3 className="font-serif text-2xl text-ivory sm:col-span-3">Fragrance notes</h3>
            <FormField label="Top" value={values.notes.top} onChange={setNote('top')} placeholder="Bergamot, Apple" hint="Separate with commas" />
            <FormField label="Heart" value={values.notes.heart} onChange={setNote('heart')} placeholder="Lavender, Rose" />
            <FormField label="Base" value={values.notes.base} onChange={setNote('base')} placeholder="Vanilla, Amber" />
          </fieldset>
        </div>

        {/* Side: image + visibility + actions */}
        <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <div className={`${panel} p-6`}>
            <h3 className="font-serif text-2xl text-ivory">Image</h3>
            <div className="mt-4">
              {values.image ? (
                <ProductImage src={values.image} alt="Product image preview" className="aspect-square rounded-xl border border-line" />
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-line text-sm text-mist">
                  No image yet
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="hidden" />
            <Button variant="outline" className="mt-4 w-full" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? 'Uploading…' : values.image ? 'Replace image' : 'Upload image'}
            </Button>
            <p className="mt-2 text-xs text-mist">JPG, PNG or WebP. Square photos look best; large images are resized automatically.</p>
            {errors.image && <p className="mt-2 text-xs text-red-300">{errors.image}</p>}
          </div>

          <div className={`${panel} space-y-5 p-6`}>
            <h3 className="font-serif text-2xl text-ivory">Visibility</h3>
            <Toggle label="In stock" hint="Off shows “Sold out” and blocks ordering" checked={values.inStock} onChange={(v) => setValues((x) => ({ ...x, inStock: v }))} />
            <Toggle label="Featured on home page" checked={values.featured} onChange={(v) => setValues((x) => ({ ...x, featured: v }))} />
            <Toggle label="Best seller" hint="Listed on the Best Sellers page" checked={values.bestSeller} onChange={(v) => setValues((x) => ({ ...x, bestSeller: v }))} />
          </div>

          <div className="space-y-3">
            <Button type="submit" className="w-full" disabled={saving || uploading}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add perfume'}
            </Button>
            {editing && (
              <button
                type="button"
                onClick={onDelete}
                className="w-full rounded-xl border border-line py-3 text-[11px] tracking-[0.3em] text-mist uppercase hover:border-red-400/60 hover:text-red-300"
              >
                Delete product
              </button>
            )}
          </div>
        </aside>
      </div>
    </form>
  );
}
