export default function ToastMsg({
  message,
  type = 'success',
  visible = true,
  onClose,
}) {
  if (!visible) return null;

  const colors = {
    success: 'border-green-500 bg-green-50 text-green-800',
    error: 'border-red-500 bg-red-50 text-red-800',
    warning: 'border-yellow-500 bg-yellow-50 text-yellow-800',
    info: 'border-blue-500 bg-blue-50 text-blue-800',
  };

  return (
    <div
      role="alert"
      className={`fixed right-4 top-4 z-50 flex min-w-72 items-center justify-between rounded-md border-l-4 px-4 py-3 shadow-lg ${
        colors[type] || colors.info
      }`}
    >
      <span>{message}</span>

      {onClose && (
        <button
          type="button"
          aria-label="Close notification"
          onClick={onClose}
          className="ml-4 text-xl leading-none opacity-60 hover:opacity-100"
        >
          &times;
        </button>
      )}
    </div>
  );
}