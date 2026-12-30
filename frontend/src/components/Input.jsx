export const fieldClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand";

function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input className={fieldClass} {...props} />
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <select className={fieldClass} {...props}>{children}</select>
    </label>
  );
}

export default Input;
