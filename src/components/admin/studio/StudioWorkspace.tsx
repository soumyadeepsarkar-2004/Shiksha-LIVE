/**
 * @module src/components/admin/studio/StudioWorkspace.tsx
 * @description 4-Tab authoring workspace for Course Studio matching Stitch Screen 2.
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

  return (
    <div className="flex-1 flex flex-col bg-[#F8F9FF]">
      {/* Top Persistent Header Bar */}
      <StudioHeaderBar
        courseId={course.id}
        title={course.title}
        batchTag={course.batchTag}
        deliveryMode={course.deliveryMode}
        initialPublished={course.isPublished}
      />

      {/* 4-Tab Navigation Bar */}
      <div className="bg-white border-b border-slate-200/80 px-6">
        <div className="max-w-7xl mx-auto flex space-x-2 pt-2">
          <button
            onClick={() => setActiveTab("curriculum")}
            className={`inline-flex items-center space-x-2 py-3 px-4 text-xs font-headline font-bold border-b-2 transition ${
              activeTab === "curriculum"
                ? "border-[#4B41E1] text-[#4B41E1]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Curriculum Builder</span>
          </button>

          <button
            onClick={() => setActiveTab("teams")}
            className={`inline-flex items-center space-x-2 py-3 px-4 text-xs font-headline font-bold border-b-2 transition ${
              activeTab === "teams"
                ? "border-[#4B41E1] text-[#4B41E1]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Microsoft Teams Live</span>
          </button>

          <button
            onClick={() => setActiveTab("quiz")}
            className={`inline-flex items-center space-x-2 py-3 px-4 text-xs font-headline font-bold border-b-2 transition ${
              activeTab === "quiz"
                ? "border-[#4B41E1] text-[#4B41E1]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Final Test Builder</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`inline-flex items-center space-x-2 py-3 px-4 text-xs font-headline font-bold border-b-2 transition ${
              activeTab === "settings"
                ? "border-[#4B41E1] text-[#4B41E1]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings &amp; Metadata</span>
          </button>

          <button
            onClick={() => setActiveTab("broadcast")}
            className={`inline-flex items-center space-x-2 py-3 px-4 text-xs font-headline font-bold border-b-2 transition ${
              activeTab === "broadcast"
                ? "border-[#0056D2] text-[#0056D2]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Radio className="w-4 h-4 text-[#0056D2]" />
            <span>Cohort Broadcaster</span>
          </button>
        </div>
      </div>

      {/* Active Tab Viewport */}
      <div className="flex-1 p-6 sm:p-8 max-w-7xl mx-auto w-full">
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

        {activeTab === "settings" && (
          <CourseSettingsTab
            course={course}
          />
        )}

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
