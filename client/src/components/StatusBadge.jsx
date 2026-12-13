import { STATUS_COLORS } from '../services/constants';

function StatusBadge({ status }) {
  const palette = STATUS_COLORS[status] || {
    bg: '#f1f5f9',
    text: '#475569',
  };

  return (
    <span
      className="status-badge"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
