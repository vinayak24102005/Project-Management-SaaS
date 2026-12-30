export function Loading() {
  return (
    <div role="status" className="flex items-center gap-3 text-muted">
      <span className="size-4 animate-spin rounded-full border-2 border-line border-t-brand motion-reduce:animate-none" />
      Loading...
    </div>
  );
}

export function ErrorMessage({ message }) {
  return message ? (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
      {message}
    </p>
  ) : null;
}

export function Empty({ title, children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {children && <p className="mt-1 text-sm text-muted">{children}</p>}
    </div>
  );
}

export function Badge({ className = "", children }) {
  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold capitalize ${className}`}>
      {children}
    </span>
  );
}
