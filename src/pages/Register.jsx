import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import FormField from '../components/auth/FormField';
import FormAlert from '../components/auth/FormAlert';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword, validatePhone } from '../services/authService';
import usePageTitle from '../utils/usePageTitle';

const EMPTY = { name: '', email: '', phone: '', password: '', confirm: '', agree: false };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Please enter your full name.';
  e.email = validateEmail(v.email);
  e.phone = validatePhone(v.phone);
  e.password = validatePassword(v.password);
  if (!v.confirm) e.confirm = 'Please confirm your password.';
  else if (v.confirm !== v.password) e.confirm = 'Passwords do not match.';
  if (!v.agree) e.agree = 'Please accept to continue.';
  return Object.fromEntries(Object.entries(e).filter(([, msg]) => msg));
}

export default function Register() {
  usePageTitle('Create an Account');
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname ?? '/account';
  if (isAuthenticated && !submitting) return <Navigate to={redirectTo} replace />;

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors(({ [field]: _, ...rest }) => rest);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register(values);
      navigate(redirectTo, { replace: true, state: { welcome: true } });
    } catch (err) {
      if (err.field) setErrors({ [err.field]: err.message });
      else setFormError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Join us"
      title="Create Account"
      subtitle="Save your delivery details for faster ordering and be first to hear about new arrivals."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <FormAlert>{formError}</FormAlert>
        <FormField label="Full name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <FormField label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <FormField
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          placeholder="077 123 4567"
          value={values.phone}
          onChange={set('phone')}
          error={errors.phone}
          hint="Used to confirm your orders on WhatsApp."
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            label="Password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            hint="8+ characters, letters & numbers."
          />
          <FormField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={values.confirm}
            onChange={set('confirm')}
            error={errors.confirm}
          />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-mist">
            <input
              type="checkbox"
              checked={values.agree}
              onChange={set('agree')}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#c9a96e]"
            />
            I agree to be contacted about my orders by email, phone or WhatsApp.
          </label>
          {errors.agree && <p className="mt-2 text-xs text-red-300">{errors.agree}</p>}
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>

        <p className="text-center text-sm text-mist">
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="text-gold hover:text-gold-light">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
