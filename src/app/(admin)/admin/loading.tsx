/**
 * @module src/app/(admin)/admin/loading.tsx
 * @description Instant editorial loading skeleton for Admin Studio transitions.
 */
export default function AdminLoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6 animate-pulse">
      <div className="h-20 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0]" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-2xl bg-white border border-[#E6E8E0]"
          />
        ))}
      </div>
      <div className="h-72 rounded-3xl bg-white border border-[#E6E8E0]" />
    </div>
  );
}
