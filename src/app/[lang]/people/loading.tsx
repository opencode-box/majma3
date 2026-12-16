export default function Loading() {
  return (
    <div className="container-page py-10" aria-busy="true" aria-live="polite">
      <div className="h-8 w-56 rounded bg-paper-2" />
      <div className="mt-3 h-4 w-80 rounded bg-paper-2" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card p-0 overflow-hidden">
            <div className="h-36 w-full bg-paper-2" />
            <div className="p-5 space-y-2">
              <div className="h-3 w-24 rounded bg-paper-2" />
              <div className="h-5 w-40 rounded bg-paper-2" />
              <div className="h-3 w-full rounded bg-paper-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
