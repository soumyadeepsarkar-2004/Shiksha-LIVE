/**
 * @module src/components/admin/studio/StudioWorkspace.tsx
 * @description Responsive 5-Tab authoring workspace for Course Studio in frosted glass design.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StudioHeaderBar from "./StudioHeaderBar";
import CourseSettingsTab from "./CourseSettingsTab";
import TeamsScheduleTab from "./TeamsScheduleTab";
import CurriculumBuilderTab from "./CurriculumBuilderTab";
import QuizBuilderTab from "./QuizBuilderTab";
import CohortBroadcaster from "@/components/admin/CohortBroadcaster";
import { Settings, Users, BookOpen, Award, Radio } from "lucide-react";

interface StudioWorkspaceProps {
  course: any;
}

export default function StudioWorkspace({ course }: StudioWorkspaceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"settings" | "teams" | "curriculum" | "quiz" | "broadcast">("curriculum");

  const refreshData = () => {
    router.refresh();
  };

  const tabs = [
    { id: "curriculum" as const, label: "Curriculum Builder", icon: BookOpen },
    { id: "teams" as const, label: "Microsoft Teams Live", icon: Users },
    { id: "quiz" as const, label: "Final Test Builder", icon: Award },
    { id: "settings" as const, label: "Settings & Metadata", icon: Settings },
    { id: "broadcast" as const, label: "Cohort Broadcaster", icon: Radio },
  ];

  return (
    <div className="flex-1 flex flex-col text-white">
      {/* Top Persistent Header Bar */}
      <StudioHeaderBar
        courseId={course.id}
        title={course.title}
        batchTag={course.batchTag}
        deliveryMode={course.deliveryMode}
        initialPublished={course.isPublished}
      />

      {/* Responsive Scrollable Tab Navigation Bar */}
      <div className="bg-white border-b border-[#E6E8E0] px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex space-x-1 sm:space-x-2 pt-1 overflow-x-auto no-scrollbar">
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
      </div>

      {/* Active Tab Viewport */}
      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
        {activeTab === "curriculum" && (
          <CurriculumBuilderTab
            courseId={course.id}
            initialModules={course.modules}
            onRefresh={refreshData}
          />
        )}

        {activeTab === "teams" && (
          <TeamsScheduleTab
            courseId={course.id}
            initialSchedule={course.teamsSchedule}
          />
        )}

        {activeTab === "quiz" && (
          <QuizBuilderTab
            courseId={course.id}
            initialQuiz={course.quiz}
            onRefresh={refreshData}
          />
        )}

        {activeTab === "settings" && <CourseSettingsTab course={course} />}

        {activeTab === "broadcast" && (
          <div className="max-w-3xl mx-auto">
            <CohortBroadcaster
              courseId={course.id}
              courseTitle={course.title}
              batchTag={course.batchTag}
            />
          </div>
        )}
      </div>
    </div>
  );
}
