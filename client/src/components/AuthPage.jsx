import { useState } from 'react';
import {
  AlertCircle,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { loginUser, registerUser } from '../api/authApi.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAuthForm(mode, values) {
  const errors = {};
  const email = values.email.trim();
  const name = values.name.trim();

  if (mode === 'register') {
    if (!name) {
      errors.name = 'Full name is required.';
    } else if (name.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (mode === 'register' && values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (mode === 'register') {
    if (!values.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return errors;
}

export default function AuthPage({ onAuthenticated, initialMessage }) {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(initialMessage || '');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
    setServerError('');
  }

  function updateField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateAuthForm(mode, values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setServerError('');
    try {
      const result =
        mode === 'register'
          ? await registerUser({
              name: values.name.trim(),
              email: values.email.trim(),
              password: values.password,
            })
          : await loginUser({
              email: values.email.trim(),
              password: values.password,
            });
      onAuthenticated(result);
    } catch (err) {
      setServerError(err.message || 'Authentication failed. Please try again.');
      if (err.fields) {
        setErrors(err.fields);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isRegister = mode === 'register';

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark" aria-hidden="true">
            <Compass size={24} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="brand-title">Campus Lost &amp; Found</h1>
            <p className="brand-subtitle">
              Sign in or create a student account to report and manage items
            </p>
          </div>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            <LogIn size={15} />
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={15} />
            Register
          </button>
        </div>

        {serverError && (
          <div className="auth-error-banner" role="alert">
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        <form className="report-form" onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <div className="form-field">
              <label className="form-label" htmlFor="auth-name">
                <span>
                  Full Name<span className="required-mark">*</span>
                </span>
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                className={`form-input ${errors.name ? 'invalid' : ''}`}
                placeholder="e.g., Prince Makadiya"
                value={values.name}
                maxLength={80}
                onChange={(e) => updateField('name', e.target.value)}
              />
              {errors.name && (
                <span className="field-error" role="alert">
                  <AlertCircle size={13} />
                  {errors.name}
                </span>
              )}
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="auth-email">
              <span>
                Email Address<span className="required-mark">*</span>
              </span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              className={`form-input ${errors.email ? 'invalid' : ''}`}
              placeholder="student@college.edu"
              value={values.email}
              maxLength={120}
              onChange={(e) => updateField('email', e.target.value)}
            />
            {errors.email && (
              <span className="field-error" role="alert">
                <AlertCircle size={13} />
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="auth-password">
              <span>
                Password<span className="required-mark">*</span>
              </span>
            </label>
            <div className="password-wrapper">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                className={`form-input password-input ${errors.password ? 'invalid' : ''}`}
                placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
                value={values.password}
                maxLength={100}
                onChange={(e) => updateField('password', e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <span className="field-error" role="alert">
                <AlertCircle size={13} />
                {errors.password}
              </span>
            )}
          </div>

          {isRegister && (
            <div className="form-field">
              <label className="form-label" htmlFor="auth-confirm-password">
                <span>
                  Confirm Password<span className="required-mark">*</span>
                </span>
              </label>
              <input
                id="auth-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className={`form-input ${errors.confirmPassword ? 'invalid' : ''}`}
                placeholder="Re-enter your password"
                value={values.confirmPassword}
                maxLength={100}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
              />
              {errors.confirmPassword && (
                <span className="field-error" role="alert">
                  <AlertCircle size={13} />
                  {errors.confirmPassword}
                </span>
              )}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="spinner" />
                {isRegister ? 'Creating account...' : 'Signing in...'}
              </>
            ) : isRegister ? (
              <>
                <UserPlus size={16} />
                Create Account
              </>
            ) : (
              <>
                <LogIn size={16} />
                Login to Portal
              </>
            )}
          </button>
        </form>

        <p className="auth-switch-hint">
          {isRegister ? 'Already have an account?' : 'New to Campus Lost & Found?'}{' '}
          <button
            type="button"
            className="auth-switch-link"
            onClick={() => switchMode(isRegister ? 'login' : 'register')}
          >
            {isRegister ? 'Login here' : 'Register here'}
          </button>
        </p>
      </div>
    </div>
  );
}
