/**
 * @module src/components/admin/studio/StudioWorkspace.tsx
 * @description Responsive 5-Tab authoring workspace for Course Studio in frosted glass design.
 */
"use client";

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudioHeaderBar from "./StudioHeaderBar";
import CourseSettingsTab from "./CourseSettingsTab";
import TeamsScheduleTab from "./TeamsScheduleTab";
import CurriculumBuilderTab from "./CurriculumBuilderTab";
import QuizBuilderTab from "./QuizBuilderTab";
import CohortBroadcaster from "@/components/admin/CohortBroadcaster";
import AdminAiSuggestDrawer from "./AdminAiSuggestDrawer";
import GrowthKitTab from "./GrowthKitTab";
import { Settings, Users, BookOpen, Award, Radio, TrendingUp } from "lucide-react";

interface StudioWorkspaceProps {
  course: any;
}

export default function StudioWorkspace({ course }: StudioWorkspaceProps) {
  const router = useRouter();
  const [courseState, setCourseState] = useState(course);
  const [activeTab, setActiveTab] = useState<
    "settings" | "teams" | "curriculum" | "quiz" | "broadcast" | "growth"
  >("curriculum");

  useEffect(() => {
    setCourseState(course);
  }, [course]);

  const refreshData = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  const handleCourseUpdated = (patch: Partial<typeof courseState>) => {
    setCourseState((prev: any) => ({ ...prev, ...patch }));
  };

  const tabs = [
    { id: "curriculum" as const, label: "Curriculum Builder", icon: BookOpen },
    { id: "teams" as const, label: "Microsoft Teams Live", icon: Users },
    { id: "quiz" as const, label: "Final Test Builder", icon: Award },
    { id: "settings" as const, label: "Settings & Metadata", icon: Settings },
    { id: "broadcast" as const, label: "Cohort Broadcaster", icon: Radio },
    { id: "growth" as const, label: "Growth & YouTube Kit", icon: TrendingUp },
  ];

  return (
    <div className="flex-1 flex flex-col text-white">
      {/* Top Persistent Header Bar */}
      <StudioHeaderBar
        courseId={courseState.id}
        title={courseState.title}
        batchTag={courseState.batchTag}
        deliveryMode={courseState.deliveryMode}
        initialPublished={courseState.isPublished}
        onPublishedChange={(next) => handleCourseUpdated({ isPublished: next })}
      />

      {/* Responsive Scrollable Tab Navigation Bar + Suggestive AI Trigger */}
      <div className="bg-white border-b border-[#E6E8E0] px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex space-x-1 sm:space-x-2 pt-1 min-w-0 flex-1 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center space-x-2 py-3 px-3.5 text-xs font-headline font-semibold border-b-2 whitespace-nowrap transition ${
                    isActive
                      ? "border-[#084036] text-[#084036]"
                      : "border-transparent text-[#6D7D77] hover:text-[#084036]"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#147A65]" : ""}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AdminAiSuggestDrawer
            courseId={courseState.id}
            courseTitle={courseState.title}
            activeTab={activeTab === "growth" ? "settings" : activeTab}
            modulesCount={courseState.modules?.length ?? 0}
            lessonsCount={
              courseState.modules?.reduce(
                (sum: number, m: any) => sum + (m.lessons?.length ?? 0),
                0
              ) ?? 0
            }
            quizQuestionsCount={courseState.quiz?.questions?.length ?? 0}
          />
        </div>
      </div>

      {/* Active Tab Viewport */}
      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
        {activeTab === "curriculum" && (
          <CurriculumBuilderTab
            courseId={courseState.id}
            initialModules={courseState.modules}
            onRefresh={refreshData}
          />
        )}

        {activeTab === "teams" && (
          <TeamsScheduleTab
            courseId={courseState.id}
            initialSchedule={courseState.teamsSchedule}
          />
        )}

        {activeTab === "quiz" && (
          <QuizBuilderTab
            courseId={courseState.id}
            initialQuiz={courseState.quiz}
            onRefresh={refreshData}
          />
        )}

        {activeTab === "settings" && (
          <CourseSettingsTab
            course={courseState}
            onCourseUpdated={handleCourseUpdated}
          />
        )}

        {activeTab === "broadcast" && (
          <div className="max-w-3xl mx-auto">
            <CohortBroadcaster
              courseId={courseState.id}
              courseTitle={courseState.title}
              batchTag={courseState.batchTag}
            />
          </div>
        )}

        {activeTab === "growth" && <GrowthKitTab course={courseState} />}
      </div>
    </div>
  );
}
