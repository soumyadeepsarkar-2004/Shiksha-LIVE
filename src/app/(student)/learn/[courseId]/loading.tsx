/**
 * @module src/app/(student)/learn/[courseId]/loading.tsx
 * @description Classroom workspace loader mirroring the dark cinema stage + syllabus drawer.
 */
export default function ClassroomWorkspaceLoading() {
  return (
    <div className="min-h-[82vh] w-full bg-[#FAFBF8] px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Theater Stage Skeleton */}
        <div className="lg:col-span-8 space-y-4">
          <div className="aspect-video w-full rounded-3xl bg-[#052E27] border border-[#084036] flex flex-col items-center justify-center gap-3 shadow-lg">
            <div className="flex items-end gap-1.5 h-8">
              <span className="w-1.5 rounded-full bg-[#8EF3B8] animate-soundwave-1" />
              <span className="w-1.5 rounded-full bg-[#8EF3B8] animate-soundwave-2" />
              <span className="w-1.5 rounded-full bg-white animate-soundwave-3" />
              <span className="w-1.5 rounded-full bg-[#8EF3B8] animate-soundwave-4" />
            </div>
            <span className="text-xs font-medium text-[#C9E5DC] tracking-wide">
              Buffering Interactive Lecture Studio...
            </span>
          </div>
          <div className="h-14 rounded-2xl bg-white border border-[#E6E8E0] animate-pulse" />
          <div className="h-44 rounded-3xl bg-white border border-[#E6E8E0] animate-pulse" />
        </div>

        {/* Right Curriculum Sidebar Skeleton */}
        <div className="lg:col-span-4 space-y-3 animate-pulse">
          <div className="h-16 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0]" />
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-20 rounded-2xl bg-white border border-[#E6E8E0]" />
          ))}
        </div>
      </div>
    </div>
  );
}
