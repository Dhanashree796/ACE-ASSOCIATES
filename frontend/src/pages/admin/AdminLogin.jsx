import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { BrandLogo, Button, Card, LoadingState } from '../../components/common';
import { FormField, FormStatusBanner } from '../../components/forms';
import { useAuth } from '../../hooks/useAuth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AdminLogin() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, redirectPath]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-charcoal-50">
        <LoadingState label="Checking session..." size="lg" />
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const nextErrors = {};
    if (!EMAIL_RE.test(email.trim())) {
      nextErrors.email = 'Please enter a valid admin email address.';
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }

    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      formRef.current?.querySelector(`[name="${firstError}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in. Please verify your credentials.';
      setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-charcoal-950 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link to="/" className="mb-4 rounded-md">
            <BrandLogo variant="light" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-300">
            Authorized ACE ASSOCIATES personnel only.
          </p>
        </div>

        <Card padding="lg" className="shadow-2xl">
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            <FormStatusBanner
              status={serverError ? 'error' : null}
              title="Authentication Failed"
              message={serverError}
            />

            <FormField
              id="admin-email"
              name="email"
              type="email"
              label="Admin Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: '' }));
              }}
              error={errors.email}
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="admin@aceassociates.com"
            />

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="text-sm font-semibold text-charcoal-900"
                >
                  Password <span className="text-brand-600" aria-hidden="true">*</span>
                </label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-charcoal-600 hover:text-brand-600 cursor-pointer"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Show
                    </>
                  )}
                </button>
              </div>
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                }}
                required
                autoComplete="current-password"
                aria-invalid={errors.password ? 'true' : undefined}
                aria-describedby={errors.password ? 'admin-password-error' : undefined}
                className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-base text-charcoal-900 min-h-12 ${
                  errors.password
                    ? 'border-red-600'
                    : 'border-charcoal-300 hover:border-charcoal-400 focus:border-brand-600'
                }`}
              />
              {errors.password && (
                <p id="admin-password-error" className="text-xs font-medium text-red-700">
                  {errors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              Sign In
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-xs text-charcoal-400">
          <Link to="/" className="hover:text-brand-400 transition-colors">
            &larr; Return to Public Website
          </Link>
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;
