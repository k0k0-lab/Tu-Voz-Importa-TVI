import React from 'react';

export default function ToastHub({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-hub-container" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`tvi-toast tvi-toast-${toast.type || 'info'}`}>
          <div className="tvi-toast-accent" />
          <div className="tvi-toast-body">
            <strong>{toast.title}</strong>
            {toast.message && <span>{toast.message}</span>}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="tvi-toast-close"
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
          <div className="tvi-toast-progress" />
        </div>
      ))}
    </div>
  );
}

