/**
 * @module src/components/admin/studio/CurriculumBuilderTab.tsx
 * @description Master curriculum tab for managing modules, lessons, and reordering in frosted glass design.
 */
"use client";

import { useEffect, useState } from "react";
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setModules(initialModules);
  }, [initialModules]);

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newModuleTitle.trim();
    if (!cleaned) return;
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/courses/${courseId}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleaned }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setModules((prev) => [...prev, { ...data.data.module, lessons: [] }]);
        setNewModuleTitle("");
        setAddingModule(false);
        onRefresh();
      } else {
        setErrorMsg(data.error?.message || "Could not create module.");
      }
    } catch {
      setErrorMsg("Network error creating module.");
    }
  };

  const handleRenameModule = async (moduleId: string, newTitle: string) => {
    setErrorMsg(null);
    const previous = modules;
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, title: newTitle } : m))
    );
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/modules/${moduleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setModules(previous);
        setErrorMsg(json?.error?.message || "Could not rename module (min 2 characters).");
      }
    } catch {
      setModules(previous);
      setErrorMsg("Network error renaming module.");
    }
  };

  const handleMoveModule = async (index: number, direction: "up" | "down") => {
    setErrorMsg(null);
    const newMods = [...modules];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newMods.length) return;

    const temp = newMods[index];
    newMods[index] = newMods[targetIdx];
    newMods[targetIdx] = temp;
    const reindexed = newMods.map((m, idx) => ({ ...m, orderIndex: idx }));
    setModules(reindexed);

    try {
      const res = await fetch(`/api/admin/courses/${courseId}/modules/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedModuleIds: reindexed.map((m) => m.id) }),
      });
      if (!res.ok) {
        setModules(modules);
        setErrorMsg("Could not reorder modules right now.");
      }
    } catch {
      setModules(modules);
      setErrorMsg("Network error reordering modules.");
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm("Are you sure you want to delete this module and its lessons?")) return;
    setErrorMsg(null);
    const previous = modules;
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/modules/${moduleId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setModules(previous);
        setErrorMsg("Could not delete module.");
      } else {
        onRefresh();
      }
    } catch {
      setModules(previous);
      setErrorMsg("Network error deleting module.");
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Are you sure you want to delete this lesson?")) return;
    setErrorMsg(null);
    const previous = modules;
    setModules((prev) =>
      prev.map((m) => ({
        ...m,
        lessons: m.lessons.filter((l: any) => l.id !== lessonId),
      }))
    );
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}`, { method: "DELETE" });
      if (!res.ok) {
        setModules(previous);
        setErrorMsg("Could not delete lesson.");
      }
    } catch {
      setModules(previous);
      setErrorMsg("Network error deleting lesson.");
    }
  };

  const handleReorderLessons = async (moduleId: string, orderedIds: string[]) => {
    setErrorMsg(null);
    const previous = modules;
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        const byId = new Map<string, any>(m.lessons.map((l: any) => [l.id, l]));
        const reordered = orderedIds
          .map((id, idx) => {
            const found = byId.get(id);
            return found ? { ...found, orderIndex: idx } : null;
          })
          .filter(Boolean);
        return { ...m, lessons: reordered };
      })
    );
    try {
      const res = await fetch(`/api/admin/lessons/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetModuleId: moduleId,
          orderedLessonIds: orderedIds,
        }),
      });
      if (!res.ok) {
        setModules(previous);
        setErrorMsg("Could not save lesson order.");
      }
    } catch {
      setModules(previous);
      setErrorMsg("Network error saving lesson order.");
    }
  };

  const handleLessonSaved = (savedLesson: any, isEdit: boolean, targetModuleId: string) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== targetModuleId) return m;
        if (isEdit) {
          return {
            ...m,
            lessons: m.lessons.map((l: any) =>
              l.id === savedLesson.id ? { ...l, ...savedLesson } : l
            ),
          };
        }
        return {
          ...m,
          lessons: [...m.lessons, savedLesson],
        };
      })
    );
  };

  return (
    <div className="space-y-6 max-w-4xl text-[#084036]">
      {errorMsg && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-headline font-semibold text-[#084036]">Curriculum &amp; Module Hierarchy</h2>
          <p className="text-xs text-[#4B5B56]">
            Structure modules, add video/Teams/study material items, and reorder sequence
          </p>
        </div>

        <button
          onClick={() => setAddingModule(true)}
          className="btn-forest space-x-1.5 text-xs px-4 py-2.5 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Module</span>
        </button>
      </div>

      {/* Add Module Inline Form */}
      {addingModule && (
        <form
          onSubmit={handleCreateModule}
          className="p-4 bg-[#F3F2E7] border border-[#E6E8E0] rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="text"
            required
            autoFocus
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            placeholder="e.g. Module Title: Core System Design"
            className="flex-1 px-3.5 py-2.5 glass-input rounded-xl text-xs font-medium"
          />
          <div className="flex items-center gap-2 justify-end">
            <button
              type="submit"
              className="btn-forest px-4 py-2 text-xs"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setAddingModule(false)}
              className="btn-outline-forest px-3.5 py-2 text-xs"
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
            onRenameModule={handleRenameModule}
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
        key={editingLesson?.id || `new-${activeModuleId}`}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        moduleId={activeModuleId}
        initialLesson={editingLesson}
        onSaved={handleLessonSaved}
      />
    </div>
  );
}
