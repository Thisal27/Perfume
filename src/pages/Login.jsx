import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import FormField from '../components/auth/FormField';
import FormAlert from '../components/auth/FormAlert';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../services/authService';
import { whatsappLink } from '../data/siteConfig';
import usePageTitle from '../utils/usePageTitle';

export default function Login() {
  usePageTitle('Sign In');
  const { login, isAuthenticated, user, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname;
  // Admins land on the dashboard (or the admin page they were trying to open); customers on their account.
  const destinationFor = (u) =>
    u?.role === 'admin' ? (from?.startsWith('/admin') ? from : '/admin') : (from ?? '/account');
  if (isAuthenticated && !submitting) return <Navigate to={destinationFor(user)} replace />;

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors(({ [field]: _, ...rest }) => rest);
    setFormError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    const emailError = validateEmail(values.email);
    if (emailError) found.email = emailError;
    if (!values.password) found.password = 'Please enter your password.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const signedIn = await login(values);
      navigate(destinationFor(signedIn), { replace: true });
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout eyebrow="Welcome back" title="Sign In" subtitle="Sign in to see your details and check out faster.">
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {sessionExpired && !formError && (
          <FormAlert tone="info">You were signed out after 20 minutes without activity. Please sign in again.</FormAlert>
        )}
        <FormAlert>{formError}</FormAlert>
        <FormField label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
        />
        <div className="flex justify-end">
          <a
            href={whatsappLink('Hi! I need help signing in to my account.')}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-mist hover:text-gold"
          >
            Forgot password? Message us
          </a>
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>

        <div className="flex items-center gap-4 text-[11px] tracking-[0.3em] text-mist/60 uppercase">
          <span className="h-px flex-1 bg-line" /> New here? <span className="h-px flex-1 bg-line" />
        </div>
        <Button to="/register" state={location.state} variant="outline" className="w-full">
          Create an account
        </Button>
      </form>
    </AuthLayout>
  );
}
