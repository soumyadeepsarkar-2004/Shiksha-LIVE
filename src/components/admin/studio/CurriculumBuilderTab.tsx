/**
 * @module src/components/admin/studio/CurriculumBuilderTab.tsx
 * @description Master curriculum tab for managing modules, lessons, and drag-and-drop/up-down reordering.
 */
"use client";

import { useState } from "react";
import ModuleAccordionCard from "./ModuleAccordionCard";
import LessonEditorDrawer from "./LessonEditorDrawer";
import { Plus, Loader2 } from "lucide-react";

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

  // Add new module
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

  // Reorder modules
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

  // Delete module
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

  // Delete lesson
  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Are you sure you want to delete this lesson?")) return;
    try {
      await fetch(`/api/admin/lessons/${lessonId}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Reorder lessons within module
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Curriculum & Module Hierarchy</h2>
          <p className="text-xs text-slate-500">
            Structure modules, add video/Teams/study material items, and reorder sequence
          </p>
        </div>

        <button
          onClick={() => setAddingModule(true)}
          className="inline-flex items-center space-x-1.5 bg-indigo-950 hover:bg-indigo-900 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Module</span>
        </button>
      </div>

      {/* Add Module Inline Form */}
      {addingModule && (
        <form onSubmit={handleCreateModule} className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center space-x-3">
          <input
            type="text"
            required
            autoFocus
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            placeholder="e.g. Module Title: Electromagnetism & Induction"
            className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setAddingModule(false)}
            className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium rounded-xl"
          >
            Cancel
          </button>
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
