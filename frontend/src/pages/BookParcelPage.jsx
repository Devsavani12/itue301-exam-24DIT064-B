import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { calculateCharge } from '../utils/charge';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  // Derived directly during render rather than stored in state
  const estimatedCharge = calculateCharge(weightKg, serviceType);
  const selectedHub = hubs.find((h) => h._id === originHubId);

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      try {
        const data = await apiRequest('/hubs');
        if (!active) return;
        const hubList = data.hubs || [];
        setHubs(hubList);
        const firstOperational = hubList.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch {
        if (active) {
          setError('Unable to load dispatch hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
      });
      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Could not book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">New Dispatch</span>
          <h1>Book a Parcel</h1>
          <p className="muted">
            Choose an operational origin hub and enter package details.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-outline">
          View My Parcels
        </Link>
      </div>

      <div className="booking-split">
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="alert alert-success">
              <p style={{ margin: '0 0 0.35rem' }}>
                Parcel booked! Tracking ID:{' '}
                <strong>{bookedParcel.trackingId}</strong> (Charge: ₹{bookedParcel.charge})
              </p>
              <Link to="/my-parcels" className="inline-link">
                Track in My Parcels →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <label className="field">
              <span>Origin Hub</span>
              <select
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                <option value="">
                  {hubsLoading ? 'Loading hubs...' : 'Select an origin hub'}
                </option>
                {hubs.map((hub) => (
                  <option
                    key={hub._id}
                    value={hub._id}
                    disabled={!hub.isOperational}
                  >
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Destination City</span>
              <input
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                required
              />
            </label>

            <label className="field">
              <span>Weight (kg)</span>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Service Type</span>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5×)</option>
              </select>
            </label>

            <div className="estimate-box">
              <span>Estimated charge:</span>
              <strong>₹{estimatedCharge}</strong>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="waybill-preview">
          <span className="eyebrow">Live Waybill Summary</span>
          <h2>Fare Breakdown</h2>
          <div className="waybill-divider" />
          <div className="waybill-row">
            <span>Origin Hub</span>
            <strong>{selectedHub ? `${selectedHub.city}` : 'Not selected'}</strong>
          </div>
          <div className="waybill-row">
            <span>Destination</span>
            <strong>{destinationCity.trim() || '—'}</strong>
          </div>
          <div className="waybill-row">
            <span>Weight</span>
            <strong>{weightKg || 0} kg</strong>
          </div>
          <div className="waybill-row">
            <span>Tier</span>
            <strong className="capitalize">{serviceType}</strong>
          </div>
          <div className="waybill-divider" />
          <div className="waybill-row">
            <span>Estimated charge</span>
            <span className="waybill-total">₹{estimatedCharge}</span>
          </div>
          <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.85rem', marginBottom: 0 }}>
            Rule: ₹50 base + ₹20 × weight (kg), multiplied by 1.5 for express and rounded to
            the nearest rupee.
          </p>
        </aside>
      </div>
    </section>
  );
}
