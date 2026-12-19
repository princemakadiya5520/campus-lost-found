import { useEffect } from 'react';
import { Loader2, Trash2 } from 'lucide-react';

export default function ConfirmModal({ item, isDeleting, onCancel, onConfirm }) {
  useEffect(() => {
    if (!item) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, isDeleting, onCancel]);

  if (!item) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon" aria-hidden="true">
          <Trash2 size={20} />
        </div>
        <h3 id="delete-modal-title" className="modal-title">
          Remove this report?
        </h3>
        <p className="modal-text">
          You are about to remove <strong>{item.itemName}</strong> ({item.type}) from the
          portal. Do this once the item has been returned or the report is no longer needed.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 size={15} className="spinner" />
                Removing...
              </>
            ) : (
              'Remove Report'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
