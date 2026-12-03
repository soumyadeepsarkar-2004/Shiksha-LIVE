/**
 * @module src/app/(admin)/admin/loading.tsx
 * @description Instant editorial loading skeleton for Admin Studio transitions.
 */
import { SikshaBrandMark } from "@/components/brand/SikshaLogo";

export default function AdminLoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
      <div className="h-20 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#084036] flex items-center justify-center animate-pulse">
            <SikshaBrandMark variant="light" className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#084036]">
              Loading Admin Operations Console...
            </span>
            <span className="block w-32 h-2 rounded-full bg-[#D8DDD2] animate-pulse" />
          </div>
        </div>
        <span className="w-4 h-4 rounded-full border-2 border-[#084036] border-t-[#8EF3B8] animate-spin" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-2xl bg-white border border-[#E6E8E0]"
          />
        ))}
      </div>
      <div className="h-72 rounded-3xl bg-white border border-[#E6E8E0] animate-pulse" />
    </div>
  );
}
