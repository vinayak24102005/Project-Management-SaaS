export function Loading() {
  return <p className="text-gray-500">Loading...</p>;
}

export function ErrorMessage({ message }) {
  return message ? <p className="rounded-lg bg-red-100 p-3 text-red-700">{message}</p> : null;
}