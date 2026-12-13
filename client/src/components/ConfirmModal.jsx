import { AlertTriangle } from 'lucide-react';

function ConfirmModal({
  isOpen,
  title = 'Delete Application',
  message,
  confirmLabel = 'Delete',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div className="modal-dialog">
        <div className="modal-header">
          <div className="modal-danger-icon">
            <AlertTriangle size={20} />
          </div>
          <h2 id="confirm-modal-title" className="modal-title">
            {title}
          </h2>
        </div>
        <p className="modal-body">{message}</p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
