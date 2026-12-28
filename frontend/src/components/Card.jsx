export default function Card({ title, children }) {
  return (
    <div className="min-h-screen bg-gray-100 px-4 py-16 text-gray-900">
      <main className="mx-auto flex max-w-sm flex-col gap-4 rounded-lg bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">{title}</h1>
        {children}
      </main>
    </div>
  )
}