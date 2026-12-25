export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8">
      <div className="h-4 w-40 animate-pulse bg-[#efefef]" />
      <div className="mt-3 h-10 w-72 animate-pulse bg-[#e5e5e5]" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse border border-[#e5e5e5] bg-[#f5f5f5]">
            <div className="aspect-[3/4] bg-[#efefef]" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 bg-[#e5e5e5]" />
              <div className="h-4 w-3/4 bg-[#e5e5e5]" />
              <div className="h-8 w-full bg-[#e5e5e5]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
