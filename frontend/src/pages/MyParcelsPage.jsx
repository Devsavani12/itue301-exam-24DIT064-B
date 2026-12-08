import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadParcels() {
      setLoading(true);
      setError('');

      try {
        const data = await apiRequest('/parcels/my', { token });
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const data = await apiRequest(`/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      setParcels((prev) =>
        prev.map((item) => (item._id === data.parcel._id ? data.parcel : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message || 'Unable to cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled'
  ).length;

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Shipment Ledger</span>
          <h1>My Parcels</h1>
          <p className="muted">Track your shipments or cancel booked parcels.</p>
        </div>

        <div className="filter-bar">
          <label htmlFor="status-filter" className="filter-label">
            Status:
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!loading && !error && (
        <div className="summary-strip">
          <span className="summary-pill">
            Total: <strong>{parcels.length}</strong>
          </span>
          <span className="summary-pill">
            Active: <strong>{activeCount}</strong>
          </span>
          <span className="summary-pill">
            Showing: <strong>{filteredParcels.length}</strong>
          </span>
        </div>
      )}

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading && <div className="status-banner">Loading your parcels…</div>}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p className="muted">
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels found with status "${statusFilter}".`}
          </p>
          <Link to="/book" className="btn btn-primary">
            Book a Parcel
          </Link>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
