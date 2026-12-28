function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
        {...props}
      />
    </label>
  );
}

export default Input;