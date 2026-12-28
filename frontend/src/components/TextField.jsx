export default function TextField({ label, ...props }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
      {label}
      <input
        className="rounded-md border border-gray-300 px-3 py-2 text-base focus:border-blue-600 focus:outline-2 focus:outline-blue-600"
        {...props}
      />
    </label>
  )
}