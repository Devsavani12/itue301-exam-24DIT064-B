import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, customer, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, password, phone },
        });
        setInfo('Account registered successfully. Please log in.');
        setMode('login');
        setPassword('');
      } else {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        login(data.customer, data.token);
        if (data.customer?.role === 'agent') {
          navigate('/agent');
        } else {
          navigate('/my-parcels');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (token) {
    return (
      <section className="page-container narrow">
        <div className="card">
          <span className="eyebrow">Active Session</span>
          <h1>Welcome back, {customer?.name}</h1>
          <p className="muted">
            Signed in as <strong>{role}</strong> ({customer?.email}).
          </p>
          <div className="actions-row">
            {role === 'agent' ? (
              <Link to="/agent" className="btn btn-primary">
                Open Agent Panel
              </Link>
            ) : (
              <>
                <Link to="/book" className="btn btn-primary">
                  Book a Parcel
                </Link>
                <Link to="/my-parcels" className="btn btn-outline">
                  View My Parcels
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container">
      <div className="editorial-split">
        <div className="editorial-intro">
          <span className="eyebrow">Regional Courier Dispatch</span>
          <h1>Thoughtful parcel booking &amp; transparent tracking.</h1>
          <p className="muted">
            Book standard or express shipments from operational hubs, see your fare before
            confirming, and track every transit milestone from pickup to doorstep.
          </p>

          <div className="feature-list">
            <div className="feature-item">
              <strong>Upfront Waybill Pricing</strong>
              <span>₹50 base + ₹20/kg standard, or 1.5× for priority Express dispatch.</span>
            </div>
            <div className="feature-item">
              <strong>Verified Operational Hubs</strong>
              <span>Live hub availability checks prevent booking from offline depots.</span>
            </div>
            <div className="feature-item">
              <strong>Real-Time Status Milestones</strong>
              <span>Booked → In Transit → Out for Delivery → Delivered.</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setInfo('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setInfo('');
              }}
            >
              Register
            </button>
          </div>

          <h2>{mode === 'login' ? 'Sign in to your desk' : 'Create customer account'}</h2>
          <p className="muted">
            {mode === 'login'
              ? 'Access your booked shipments or agent dispatch controls.'
              : 'New accounts are registered with the customer role.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {info && <div className="alert alert-success">{info}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <>
                <label className="field">
                  <span>Full Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Patel"
                    required
                  />
                </label>

                <label className="field">
                  <span>Phone</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </label>
              </>
            )}

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
              />
            </label>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Login'
                : 'Register'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
