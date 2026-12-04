import React, { useState } from 'react';
import { Eye, EyeOff, ChartNoAxesColumnIncreasing, ShieldCheck, Factory, LockKeyhole } from 'lucide-react';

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
  const [message, setMessage] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setMessage('Frontend demo: login details are ready to connect to your ERP.');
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

      <section className="form-panel" aria-label="Sign in">
        <div className="form-wrap">
          <p className="form-eyebrow">SECURE ERP ACCESS</p>
          <h2>Welcome back</h2>
          <p className="form-intro">Sign in with your HIGHGRIPSOCKS employee credentials.</p>

          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="username">Username / Email</label>
            <input id="username" name="username" type="text" autoComplete="username" required />

            <label className="field-label" htmlFor="password">Password</label>
            <div className="password-field">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required />
              <button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </div>

            <label className="field-label" htmlFor="role">Demo role</label>
            <select id="role" name="role" defaultValue={roles[0]}>
              {roles.map((role) => <option key={role}>{role}</option>)}
            </select>

            <div className="form-options">
              <label className="remember"><input type="checkbox" name="remember" defaultChecked /> <span>Remember me</span></label>
              <a href="#forgot-password" onClick={(event) => { event.preventDefault(); setMessage('Please contact your ERP administrator to reset your password.'); }}>Forgot password?</a>
            </div>

            <button className="submit-button" type="submit">Login to HIGHGRIPSOCKS ERP</button>
            <div className="security-note">
              <LockKeyhole aria-hidden="true" />
              <div>
                <strong>Secure enterprise access</strong>
                <span>Role permissions and activity are audited.</span>
              </div>
            </div>
            <p className="form-message" role="status">{message}</p>
          </form>
        </div>
      </section>
    </main>
  );
}
