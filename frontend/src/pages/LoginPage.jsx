import React, { useState } from 'react';
import { Eye, EyeOff, ChartNoAxesColumnIncreasing, ShieldCheck, Factory, LockKeyhole } from 'lucide-react';
import Dashboard from './Dashboard.jsx';

const roles = [
  'SUPER ADMINISTRATOR',
  'MANAGING DIRECTOR',
  'GENERAL MANAGER',
  'PRODUCTION MANAGER',
  'PURCHASE MANAGER',
  'INVENTORY MANAGER',
  'PRODUCTION SUPERVISOR',
  'MACHINE OPERATOR',
  'QUALITY INSPECTOR',
  'HR MANAGER',
  'ACCOUNTS MANAGER',
  'SALES MANAGER',
  'WAREHOUSE STAFF',
  'DISPATCH STAFF',
  'AUDITOR',
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registeredUser, setRegisteredUser] = useState(null);
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [message, setMessage] = useState('');

  function handleLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('username')?.toString().trim().toLowerCase();
    const password = formData.get('password')?.toString();

    if (!registeredUser) {
      setMessage('Please register before signing in.');
    } else if (email !== registeredUser.email || password !== registeredUser.password) {
      setMessage('Email or password is incorrect.');
    } else {
      setAuthenticatedUser({
        name: registeredUser.name,
        email: registeredUser.email,
        role: formData.get('role')?.toString() || 'MANAGING DIRECTOR',
      });
    }
  }

  if (authenticatedUser) {
    return <Dashboard user={authenticatedUser} onSignOut={() => setAuthenticatedUser(null)} />;
  }

  function handleRegister(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name')?.toString().trim();
    const email = formData.get('email')?.toString().trim().toLowerCase();
    const password = formData.get('password')?.toString();
    const confirmPassword = formData.get('confirmPassword')?.toString();

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    setRegisteredUser({ name, email, password });
    setIsRegistering(false);
    setShowPassword(false);
    setMessage('Registration complete. Sign in with your new credentials.');
  }

  function toggleAuthMode() {
    setIsRegistering(!isRegistering);
    setShowPassword(false);
    setMessage('');
  }

  return (
    <main className="login-layout">
      <section className="brand-panel" aria-label="HIGHGRIPSOCKS introduction">
        <div className="brand-mark" aria-hidden="true">HS</div>
        <div className="brand-copy">
          <div className="brand-name">HIGHGRIPSOCKS</div>
          <div className="brand-tagline">Stay Grounded. Move Freely.</div>
        </div>

        <div className="brand-message">
          <p className="eyebrow">MANUFACTURING INTELLIGENCE</p>
          <h1>One factory.<br /><span>Complete control.</span></h1>
          <p className="brand-description">
            Connect people, production, inventory and decisions in one secure manufacturing workspace.
          </p>
        </div>

        <div className="features">
          <div className="feature"><Factory aria-hidden="true" /><span>Live production<br />visibility</span></div>
          <div className="feature"><ShieldCheck aria-hidden="true" /><span>Role-secured<br />operations</span></div>
          <div className="feature"><ChartNoAxesColumnIncreasing aria-hidden="true" /><span>Decision-ready<br />insights</span></div>
        </div>
      </section>

      <section className="form-panel" aria-label={isRegistering ? 'Register' : 'Sign in'}>
        <div className="form-wrap">
          <p className="form-eyebrow">{isRegistering ? 'CREATE YOUR ACCOUNT' : 'SECURE ERP ACCESS'}</p>
          <h2>{isRegistering ? 'Create account' : 'Welcome back'}</h2>
          <p className="form-intro">
            {isRegistering
              ? 'Register to access the HIGHGRIPSOCKS workspace.'
              : 'Sign in with your HIGHGRIPSOCKS employee credentials.'}
          </p>

          {isRegistering ? (
            <form onSubmit={handleRegister} autoComplete="off">
              <label className="field-label" htmlFor="register-name">Name</label>
              <input id="register-name" name="name" type="text" autoComplete="name" required />

              <label className="field-label" htmlFor="register-email">Username / Email</label>
              <input id="register-email" name="email" type="email" autoComplete="off" required />

              <label className="field-label" htmlFor="register-password">Password</label>
              <div className="password-field">
                <input id="register-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required />
                <button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>

              <label className="field-label" htmlFor="confirm-password">Confirm password</label>
              <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
              <button className="submit-button" type="submit">Register</button>
              <p className="auth-switch">
                Already registered?{' '}
                <button type="button" onClick={toggleAuthMode}>Sign in</button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleLogin} autoComplete="off">
              <label className="field-label" htmlFor="username">Username / Email</label>
              <input id="username" name="username" type="text" autoComplete="off" required />

              <label className="field-label" htmlFor="password">Password</label>
              <div className="password-field">
                <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required />
                <button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>

              <label className="field-label" htmlFor="role">Demo role</label>
              <select id="role" name="role" defaultValue="MANAGING DIRECTOR">
                {roles.map((role) => <option key={role}>{role}</option>)}
              </select>

              <div className="form-options">
                <label className="remember"><input type="checkbox" name="remember" /> <span>Remember me</span></label>
                <a href="#forgot-password" onClick={(event) => { event.preventDefault(); setMessage('Please contact your ERP administrator to reset your password.'); }}>Forgot password?</a>
              </div>

              <button className="submit-button" type="submit">Login to HIGHGRIPSOCKS ERP</button>
              <p className="auth-switch">
                Don't have an account?{' '}
                <button type="button" onClick={toggleAuthMode}>Register</button>
              </p>
            </form>
          )}

          <p className="form-message" role="status">{message}</p>
          <div className="security-note">
            <LockKeyhole aria-hidden="true" />
            <div>
              <strong>Secure enterprise access</strong>
              <span>Role permissions and activity are audited.</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
