import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import FormField from '../components/auth/FormField';
import FormAlert from '../components/auth/FormAlert';
import OrderHistory from '../components/account/OrderHistory';
import Button from '../components/ui/Button';
import { BagIcon, LogOutIcon } from '../components/ui/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { validatePassword, validatePhone } from '../services/validation';
import { formatLKR } from '../utils/format';
import usePageTitle from '../utils/usePageTitle';

const card = 'rounded-2xl border border-line bg-charcoal p-8 sm:p-10';
const cardTitle = 'font-serif text-3xl text-ivory';

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const [values, setValues] = useState({
    name: user.name,
    phone: user.phone,
    address: user.address,
    city: user.city,
  });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors(({ [field]: _, ...rest }) => rest);
    setSaved(false);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.name.trim()) found.name = 'Please enter your name.';
    const phoneError = validatePhone(values.phone);
    if (phoneError) found.phone = phoneError;
    setErrors(found);
    if (Object.keys(found).length) return;
    await updateProfile(values);
    setSaved(true);
  };

  return (
    <form onSubmit={onSubmit} noValidate className={card}>
      <h2 className={cardTitle}>Your Details</h2>
      <p className="mt-2 text-sm text-mist">Saved details are added to your WhatsApp orders automatically.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <FormField label="Full name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <FormField label="Mobile number" type="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} error={errors.phone} />
        <FormField label="Email" value={user.email} disabled hint="Contact us to change your email." className="sm:col-span-2 [&_input]:opacity-60" />
        <FormField
          as="textarea"
          label="Delivery address"
          autoComplete="street-address"
          value={values.address}
          onChange={set('address')}
          placeholder="House no, street, area"
          className="sm:col-span-2"
        />
        <FormField label="City / Town" autoComplete="address-level2" value={values.city} onChange={set('city')} placeholder="Colombo" />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Button type="submit">Save details</Button>
        {saved && <span role="status" className="text-sm text-gold">Details saved.</span>}
      </div>
    </form>
  );
}

function PasswordForm() {
  const { changePassword } = useAuth();
  const [values, setValues] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors(({ [field]: _, ...rest }) => rest);
    setDone(false);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.current) found.current = 'Please enter your current password.';
    const pw = validatePassword(values.next);
    if (pw) found.next = pw;
    if (values.confirm !== values.next) found.confirm = 'Passwords do not match.';
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await changePassword(values.current, values.next);
      setValues({ current: '', next: '', confirm: '' });
      setDone(true);
    } catch (err) {
      setErrors({ current: err.message });
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className={card}>
      <h2 className={cardTitle}>Change Password</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <FormField label="Current" type="password" autoComplete="current-password" value={values.current} onChange={set('current')} error={errors.current} />
        <FormField label="New" type="password" autoComplete="new-password" value={values.next} onChange={set('next')} error={errors.next} />
        <FormField label="Confirm new" type="password" autoComplete="new-password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Button type="submit" variant="outline">Update password</Button>
        {done && <span role="status" className="text-sm text-gold">Password updated.</span>}
      </div>
    </form>
  );
}

export default function Account() {
  usePageTitle('My Account');
  const { user, logout } = useAuth();
  const { itemCount, subtotal } = useCart();
  const location = useLocation();
  const firstName = user.name.split(' ')[0];
  const memberSince = new Date(user.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  // After signing out, RequireAuth sends the visitor to the home page.
  const onLogout = () => logout();

  return (
    <>
      <PageHeader
        eyebrow="My account"
        title={location.state?.welcome ? `Welcome, ${firstName}` : `Hello, ${firstName}`}
        subtitle={`Member since ${memberSince}`}
      />

      <section className="container-luxe grid gap-8 py-16 sm:py-20 lg:grid-cols-[1fr_340px] lg:gap-12">
        <div className="space-y-8">
          {location.state?.welcome && (
            <FormAlert tone="success">Your account has been created. Add your delivery address below for faster ordering.</FormAlert>
          )}
          <ProfileForm />
          <PasswordForm />
        </div>

        <aside className="space-y-8">
          {user.role === 'admin' && (
            <Button to="/admin" className="w-full">
              Open admin dashboard
            </Button>
          )}
          <div className={card}>
            <h2 className="font-serif text-2xl text-ivory">Your Bag</h2>
            <div className="mt-6 flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-gold">
                <BagIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-ivory">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </p>
                <p className="text-sm text-mist">{formatLKR(subtotal)}</p>
              </div>
            </div>
            <Button to={itemCount ? '/cart' : '/shop'} variant="outline" className="mt-8 w-full">
              {itemCount ? 'View bag' : 'Start shopping'}
            </Button>
          </div>

          <div className={card}>
            <h2 className="font-serif text-2xl text-ivory">Your Orders</h2>
            <OrderHistory />
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-line py-4 text-[11px] tracking-[0.3em] text-mist uppercase transition-colors hover:border-gold hover:text-gold"
          >
            <LogOutIcon className="h-4 w-4" /> Sign out
          </button>
        </aside>
      </section>
    </>
  );
}
