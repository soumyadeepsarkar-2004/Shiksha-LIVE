/**
 * @module src/app/loading.tsx
 * @description Public editorial skeleton with SikshaLive Mint orbit shimmer.
 */
import { SikshaBrandMark } from "@/components/brand/SikshaLogo";

export default function PublicLoadingSkeleton() {
  return (
    <div className="min-h-[75vh] w-full bg-[#FAFBF8] flex flex-col">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="flex flex-col items-center justify-center py-6 gap-3">
          <div className="relative w-14 h-14 flex items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-[#E6E8E0] border-t-[#084036] border-r-[#8EF3B8] animate-spin" />
            <div className="w-10 h-10 rounded-xl bg-[#084036] flex items-center justify-center">
              <SikshaBrandMark variant="light" className="w-5 h-5" />
            </div>
          </div>
          <span className="text-xs font-medium text-[#4B5B56] tracking-wide">
            Loading cohort tracks...
          </span>
        </div>

        <div className="h-44 rounded-3xl bg-[#F3F2E7] border border-[#E6E8E0] animate-pulse" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 rounded-2xl bg-white border border-[#E6E8E0] p-5 space-y-4 animate-pulse"
            >
              <div className="h-32 rounded-xl bg-[#F3F2E7]" />
              <div className="h-4 w-3/4 rounded bg-[#E6E8E0]" />
              <div className="h-3 w-1/2 rounded bg-[#E6E8E0]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
