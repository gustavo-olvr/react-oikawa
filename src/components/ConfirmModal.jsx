import { useEffect, useRef } from 'react';

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  savingLabel = 'Salvando...',
  saving = false,
  onConfirm,
  onCancel
}) {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();

    const onKey = event => {
      if (event.key === 'Escape' && !saving) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={() => !saving && onCancel()}>
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={e => e.stopPropagation()}
      >
        <h3 id="modal-title">{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button ref={confirmRef} onClick={onConfirm} className="btn-primary" disabled={saving}>
            {saving ? savingLabel : confirmLabel}
          </button>
          <button onClick={onCancel} className="btn-text-only danger" disabled={saving}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
