const ICONES = { success: '✓', error: '!', info: 'i' };

export default function Alert({ type, message, actionLabel, onAction, onClose }) {
  if (!message) return null;

  return (
    <div
      className={`custom-alert ${type === 'success' ? '' : type}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <div className="alert-icon">{ICONES[type]}</div>
      <div className="alert-text">{message}</div>
      {actionLabel && (
        <button
          type="button"
          className="alert-action"
          onClick={() => {
            onAction?.();
            onClose?.();
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
