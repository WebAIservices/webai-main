/** App Shell fallback shown while a dynamic page's URL data resolves. */
export function PageSkeleton() {
  return (
    <div aria-hidden="true" className="border-b border-border">
      <div className="container-page pt-10 pb-16 sm:pt-12 lg:pb-24">
        <div className="h-3 w-40 rounded bg-muted" />
        <div className="mt-16 h-3 w-28 rounded bg-muted" />
        <div className="mt-6 h-12 w-full max-w-3xl rounded-lg bg-muted" />
        <div className="mt-3 h-12 w-2/3 max-w-2xl rounded-lg bg-muted" />
        <div className="mt-8 h-4 w-full max-w-xl rounded bg-muted" />
        <div className="mt-3 h-4 w-1/2 max-w-md rounded bg-muted" />
      </div>
    </div>
  );
}
