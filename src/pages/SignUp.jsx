import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { signupUser, clearError } from '../store/authSlice';
import { Eye, EyeOff, UserPlus, AlertCircle } from 'lucide-react';
import './Auth.css';

const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { level: 0, label: 'Weak', className: 'weak' };
  if (score <= 3) return { level: 1, label: 'Medium', className: 'medium' };
  return { level: 2, label: 'Strong', className: 'strong' };
};

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const strength = getPasswordStrength(password);

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Clear errors on unmount
  useEffect(() => {
    return () => dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!fullName.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    dispatch(signupUser({ fullName: fullName.trim(), email: email.trim(), password }));
  };

  const displayError = localError || error;

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-enter">
        {/* Brand */}
        <div className="auth-brand">
          <h1>Linguaflow</h1>
          <p>Create your account to get started</p>
        </div>

        {/* Error */}
        {displayError && (
          <div className="auth-error">
            <AlertCircle size={18} />
            <span>{displayError}</span>
          </div>
        )}

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-input-group">
            <input
              id="signup-name"
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />
            <label htmlFor="signup-name">Full name</label>
          </div>

          <div className="auth-input-group">
            <input
              id="signup-email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <label htmlFor="signup-email">Email address</label>
          </div>

          <div className="auth-input-group">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <label htmlFor="signup-password">Password</label>
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Password Strength */}
          {password.length > 0 && (
            <>
              <div className="password-strength">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={`strength-bar ${
                      i <= strength.level
                        ? `active-${strength.className}`
                        : ''
                    }`}
                  />
                ))}
              </div>
              <span className={`strength-label ${strength.className}`}>
                {strength.label}
              </span>
            </>
          )}

          <div className="auth-input-group">
            <input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className={
                confirmPassword && confirmPassword !== password
                  ? 'input-error'
                  : ''
              }
              required
            />
            <label htmlFor="signup-confirm">Confirm password</label>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isLoading}
            id="signup-submit"
          >
            <span className="btn-content">
              {isLoading ? (
                <span className="auth-spinner" />
              ) : (
                <>
                  <UserPlus size={20} />
                  Create Account
                </>
              )}
            </span>
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/signin">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
