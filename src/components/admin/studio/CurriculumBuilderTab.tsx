/**
 * @module src/components/admin/studio/CurriculumBuilderTab.tsx
 * @description Master curriculum tab for managing modules, lessons, and reordering in frosted glass design.
 */
"use client";

import { useState } from "react";
import ModuleAccordionCard from "./ModuleAccordionCard";
import LessonEditorDrawer from "./LessonEditorDrawer";
import { Plus } from "lucide-react";

interface CurriculumBuilderTabProps {
  courseId: string;
  initialModules: any[];
  onRefresh: () => void;
}

export default function CurriculumBuilderTab({
  courseId,
  initialModules,
  onRefresh,
}: CurriculumBuilderTabProps) {
  const [modules, setModules] = useState<any[]>(initialModules);
  const [addingModule, setAddingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string>("");
  const [editingLesson, setEditingLesson] = useState<any | null>(null);

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModuleTitle.trim()) return;

    try {
      const res = await fetch(`/api/admin/courses/${courseId}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newModuleTitle.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setModules([...modules, { ...data.data.module, lessons: [] }]);
        setNewModuleTitle("");
        setAddingModule(false);
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveModule = async (index: number, direction: "up" | "down") => {
    const newMods = [...modules];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newMods.length) return;

    const temp = newMods[index];
    newMods[index] = newMods[targetIdx];
    newMods[targetIdx] = temp;
    setModules(newMods);

    try {
      await fetch(`/api/admin/courses/${courseId}/modules/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedModuleIds: newMods.map((m) => m.id) }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm("Are you sure you want to delete this module and its lessons?")) return;
    try {
      await fetch(`/api/admin/courses/${courseId}/modules/${moduleId}`, {
        method: "DELETE",
      });
      setModules(modules.filter((m) => m.id !== moduleId));
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Are you sure you want to delete this lesson?")) return;
    try {
      await fetch(`/api/admin/lessons/${lessonId}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReorderLessons = async (moduleId: string, orderedIds: string[]) => {
    try {
      await fetch(`/api/admin/lessons/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetModuleId: moduleId,
          orderedLessonIds: orderedIds,
        }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Curriculum &amp; Module Hierarchy</h2>
          <p className="text-xs text-slate-400">
            Structure modules, add video/Teams/study material items, and reorder sequence
          </p>
        </div>

        <button
          onClick={() => setAddingModule(true)}
          className="inline-flex items-center justify-center space-x-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Module</span>
        </button>
      </div>

      {/* Add Module Inline Form */}
      {addingModule && (
        <form
          onSubmit={handleCreateModule}
          className="p-4 glass-panel border-sky-400/35 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="text"
            required
            autoFocus
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            placeholder="e.g. Module Title: Electromagnetism & Induction"
            className="flex-1 px-3.5 py-2.5 glass-input rounded-xl text-xs font-semibold"
          />
          <div className="flex items-center gap-2 justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white text-xs font-bold rounded-xl shadow"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setAddingModule(false)}
              className="px-3 py-2 glass-subtle hover:bg-white/10 text-slate-300 text-xs font-medium rounded-xl"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Modules List */}
      <div className="space-y-4">
        {modules.map((mod, idx) => (
          <ModuleAccordionCard
            key={mod.id}
            module={mod}
            isFirst={idx === 0}
            isLast={idx === modules.length - 1}
            onMoveModuleUp={() => handleMoveModule(idx, "up")}
            onMoveModuleDown={() => handleMoveModule(idx, "down")}
            onDeleteModule={() => handleDeleteModule(mod.id)}
            onAddLesson={(mId) => {
              setActiveModuleId(mId);
              setEditingLesson(null);
              setDrawerOpen(true);
            }}
            onEditLesson={(lesson) => {
              setActiveModuleId(mod.id);
              setEditingLesson(lesson);
              setDrawerOpen(true);
            }}
            onDeleteLesson={handleDeleteLesson}
            onReorderLessons={handleReorderLessons}
          />
        ))}
      </div>

      {/* Lesson Drawer */}
      <LessonEditorDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        moduleId={activeModuleId}
        initialLesson={editingLesson}
        onSaved={onRefresh}
      />
    </div>
  );
}
