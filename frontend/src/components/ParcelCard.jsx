const STATUS_COLOR_MAP = {
  booked: { bg: '#e6effa', color: '#1d4ed8', border: '#bfd4f2' },
  'in-transit': { bg: '#fff0e0', color: '#c2410c', border: '#f5cfa8' },
  'out-for-delivery': { bg: '#f2eafa', color: '#7e22ce', border: '#d9c2f0' },
  delivered: { bg: '#e3f5eb', color: '#15803d', border: '#b3dec4' },
  cancelled: { bg: '#efece6', color: '#57534e', border: '#d6d0c4' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-label">Waybill / Tracking ID</span>
          <h3 className="tracking-id">{trackingId}</h3>
        </div>

        <div className="badge-group">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-pill"
            style={{
              backgroundColor: pillStyle.bg,
              color: pillStyle.color,
              borderColor: pillStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-meta-grid">
        <div>
          <span className="meta-label">Destination</span>
          <p className="meta-value">{destinationCity}</p>
        </div>
        <div>
          <span className="meta-label">Weight</span>
          <p className="meta-value mono">{weightKg} kg</p>
        </div>
        <div>
          <span className="meta-label">Service</span>
          <p className="meta-value capitalize">{serviceType}</p>
        </div>
        <div>
          <span className="meta-label">Charge</span>
          <p className="meta-value mono">₹{charge}</p>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
