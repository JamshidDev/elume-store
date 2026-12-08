// Sahifa ochilayotganda ko'rinadigan skeletlar (Next.js loading.tsx uchun).
export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3 md:gap-x-4 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[3/4] rounded-xl" />
          <div className="skeleton mt-2.5 h-4 w-1/2 rounded" />
          <div className="skeleton mt-1.5 h-3 w-full rounded" />
          <div className="skeleton mt-1 h-3 w-4/5 rounded" />
          <div className="skeleton mt-2.5 h-9 w-full rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function CatalogSkeleton() {
  return (
    <div className="container pt-3">
      <div className="skeleton h-3 w-32 rounded" />
      <div className="skeleton mt-4 h-8 w-56 rounded-lg" />
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-9 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mt-6">
        <GridSkeleton />
      </div>
    </div>
  )
}

export function ProductSkeleton() {
  return (
    <div className="container pt-3">
      <div className="skeleton h-3 w-64 max-w-full rounded" />
      <div className="mt-4 grid gap-5 md:grid-cols-2 md:gap-8 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
        <div className="flex gap-3">
          <div className="hidden w-[68px] shrink-0 flex-col gap-2 md:flex">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="skeleton aspect-[3/4] rounded-lg" />
            ))}
          </div>
          <div className="skeleton -mx-3 aspect-[3/4] flex-1 md:mx-0 md:rounded-xl" />
        </div>
        <div>
          <div className="skeleton h-6 w-full rounded" />
          <div className="skeleton mt-2 h-6 w-3/4 rounded" />
          <div className="skeleton mt-3 h-4 w-40 rounded" />
          <div className="skeleton mt-6 h-9 w-48 rounded-lg" />
          <div className="mt-5 flex gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="skeleton h-[75px] w-14 rounded-lg" />
            ))}
          </div>
          <div className="skeleton mt-6 h-16 w-full rounded-xl" />
          <div className="skeleton mt-4 h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}
