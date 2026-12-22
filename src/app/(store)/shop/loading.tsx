export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8">
      <div className="h-4 w-40 animate-pulse bg-[#202020]" />
      <div className="mt-3 h-10 w-72 animate-pulse bg-[#282828]" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse border border-[#2e2e2e] bg-[#191919]">
            <div className="aspect-[3/4] bg-[#202020]" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 bg-[#282828]" />
              <div className="h-4 w-3/4 bg-[#282828]" />
              <div className="h-8 w-full bg-[#282828]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
