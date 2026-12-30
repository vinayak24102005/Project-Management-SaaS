export default function ToastMsg({ message, type = "success" }) {
  const colors = { success: "bg-done", error: "bg-red-600" };

  return (
    <div role="alert"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-xl">
      <span className={`size-2.5 rounded-full ${colors[type]}`} />
      {message}
    </div>
  );
}
