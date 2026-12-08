import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { role, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;
    let active = true;

    async function fetchAgentData() {
      try {
        const [parcelRes, hubRes] = await Promise.all([
          apiRequest('/parcels', { token }),
          apiRequest('/hubs'),
        ]);
        if (!active) return;
        setParcels(parcelRes.parcels || []);
        setHubs(hubRes.hubs || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setMessage(err.message || 'Failed to load agent operations.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAgentData();
    return () => {
      active = false;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleAdvanceStatus = async (parcelId) => {
    setMessage('');
    try {
      const data = await apiRequest(`/parcels/${parcelId}/status`, {
        method: 'PATCH',
        token,
      });
      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
      setMessage(`Updated ${data.parcel.trackingId} to "${data.parcel.status}".`);
    } catch (err) {
      setMessage(err.message || 'Could not update parcel status.');
    }
  };

  const handleToggleHub = async (hubId) => {
    setMessage('');
    try {
      const data = await apiRequest(`/hubs/${hubId}`, {
        method: 'PATCH',
        token,
      });
      setHubs((prev) =>
        prev.map((h) => (h._id === data.hub._id ? data.hub : h))
      );
      setMessage(
        `${data.hub.name} is now ${data.hub.isOperational ? 'operational' : 'unavailable'}.`
      );
    } catch (err) {
      setMessage(err.message || 'Could not toggle hub status.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Operations Desk</span>
          <h1>Agent Panel</h1>
          <p className="muted">
            Advance parcel delivery milestones and manage hub operational status.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      {loading ? (
        <div className="status-banner">Loading agent dashboard…</div>
      ) : (
        <div className="agent-sections">
          <div className="card">
            <h2>Parcel Status Updates</h2>
            {parcels.length === 0 ? (
              <p className="muted">No parcels queued for status updates yet.</p>
            ) : (
              <div className="agent-list">
                {parcels.map((parcel) => (
                  <div key={parcel._id} className="agent-row">
                    <div>
                      <strong style={{ fontFamily: 'var(--font-mono)' }}>
                        {parcel.trackingId}
                      </strong>{' '}
                      → {parcel.destinationCity}
                      <span className="muted" style={{ marginLeft: '0.4rem' }}>
                        ({parcel.status})
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={
                        parcel.status === 'delivered' || parcel.status === 'cancelled'
                      }
                      onClick={() => handleAdvanceStatus(parcel._id)}
                    >
                      Advance Status
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2>Hub Operational Controls</h2>
            <div className="agent-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="agent-row">
                  <div>
                    <strong>{hub.name}</strong> ({hub.city}) —{' '}
                    <span>{hub.isOperational ? 'Operational' : 'Offline'}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    Toggle Hub
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
