/**
 * @module src/app/(student)/loading.tsx
 * @description Student Portal contextual loader featuring study wave bars & KPI shimmers.
 */
export default function StudentPortalLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
      {/* Study Wave Loading Pill */}
      <div className="flex items-center justify-between bg-white border border-[#E6E8E0] rounded-2xl px-5 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-end gap-1 h-5">
            <span className="w-1 rounded-full bg-[#084036] animate-soundwave-1" />
            <span className="w-1 rounded-full bg-[#147A65] animate-soundwave-2" />
            <span className="w-1 rounded-full bg-[#8EF3B8] animate-soundwave-3" />
            <span className="w-1 rounded-full bg-[#084036] animate-soundwave-4" />
          </div>
          <span className="text-xs font-semibold text-[#084036]">
            Syncing cohort progress &amp; scholar streaks...
          </span>
        </div>
        <div className="h-5 w-24 rounded-full bg-[#8EF3B8]/50 animate-pulse" />
      </div>

      {/* Banner Shimmer */}
      <div className="h-36 rounded-3xl bg-[#084036]/90 animate-pulse" />

      {/* KPI Row Shimmer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
        {[1, 2, 3].map((k) => (
          <div key={k} className="h-24 rounded-2xl bg-white border border-[#E6E8E0]" />
        ))}
      </div>

      {/* Courses & Leaderboard Shimmer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
        <div className="lg:col-span-7 h-72 rounded-3xl bg-white border border-[#E6E8E0]" />
        <div className="lg:col-span-5 h-72 rounded-3xl bg-[#F3F2E7] border border-[#E6E8E0]" />
      </div>
    </div>
  );
}
