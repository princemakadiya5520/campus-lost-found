import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function AlertBanner({ alert, onDismiss }) {
  if (!alert) return null;

  const isSuccess = alert.kind === 'success';
  return (
    <div className="alert-container">
      <div
        className={`alert-banner ${isSuccess ? 'success' : 'error'}`}
        role={isSuccess ? 'status' : 'alert'}
      >
        <div className="alert-content">
          {isSuccess ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{alert.message}</span>
        </div>
        <button
          type="button"
          className="alert-close"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
