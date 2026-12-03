/**
 * @module src/components/admin/studio/ModuleAccordionCard.tsx
 * @description Single frosted glass module card in curriculum builder with lesson list and reorder buttons.
 */
"use client";

import { useState } from "react";
import LessonItemRow from "./LessonItemRow";
import { ChevronDown, ChevronUp, Plus, Trash2, ArrowUp, ArrowDown, Pencil, Check, X } from "lucide-react";

interface ModuleAccordionCardProps {
  module: {
    id: string;
    title: string;
    orderIndex: number;
    lessons: any[];
  };
  isFirst: boolean;
  isLast: boolean;
  onMoveModuleUp: () => void;
  onMoveModuleDown: () => void;
  onRenameModule: (moduleId: string, newTitle: string) => void;
  onDeleteModule: () => void;
  onAddLesson: (moduleId: string) => void;
  onEditLesson: (lesson: any) => void;
  onDeleteLesson: (lessonId: string) => void;
  onReorderLessons: (moduleId: string, orderedIds: string[]) => void;
}

export default function ModuleAccordionCard({
  module,
  isFirst,
  isLast,
  onMoveModuleUp,
  onMoveModuleDown,
  onRenameModule,
  onDeleteModule,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
  onReorderLessons,
}: ModuleAccordionCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(module.title);

  const commitTitleRename = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = draftTitle.trim();
    setEditingTitle(false);
    if (cleaned && cleaned !== module.title) {
      onRenameModule(module.id, cleaned);
    } else {
      setDraftTitle(module.title);
    }
  };

  const moveLesson = (index: number, direction: "up" | "down") => {
    const newLessons = [...module.lessons];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newLessons.length) return;

    const temp = newLessons[index];
    newLessons[index] = newLessons[targetIndex];
    newLessons[targetIndex] = temp;

    onReorderLessons(
      module.id,
      newLessons.map((l) => l.id)
    );
  };

  return (
    <div className="bg-white border border-[#E6E8E0] rounded-3xl overflow-hidden shadow-sm text-[#084036]">
      {/* Module Header Bar */}
      <div className="bg-[#FAFBF8] px-4 sm:px-5 py-3.5 border-b border-[#E6E8E0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5 min-w-0 flex-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 text-[#4B5B56] hover:text-[#084036] rounded-lg hover:bg-[#F3F2E7] transition shrink-0"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65] shrink-0">
            Module {module.orderIndex + 1}
          </span>
          {editingTitle ? (
            <form onSubmit={commitTitleRename} className="flex items-center gap-1.5 flex-1 min-w-0">
              <input
                type="text"
                autoFocus
                required
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setDraftTitle(module.title);
                    setEditingTitle(false);
                  }
                }}
                className="flex-1 min-w-0 px-2.5 py-1 glass-input rounded-lg text-xs font-semibold text-[#084036]"
              />
              <button
                type="submit"
                title="Save Module Title"
                className="p-1 rounded-lg bg-[#084036] text-[#8EF3B8] hover:bg-[#052E27] transition"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Cancel Rename"
                onClick={() => {
                  setDraftTitle(module.title);
                  setEditingTitle(false);
                }}
                className="p-1 rounded-lg text-[#6D7D77] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <h3 className="font-semibold text-sm text-[#084036] truncate">{module.title}</h3>
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(module.title);
                  setEditingTitle(true);
                }}
                title="Rename Module"
                className="p-1 text-[#6D7D77] hover:text-[#084036] rounded-lg hover:bg-[#F3F2E7] transition shrink-0"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          )}
          <span className="hidden sm:inline text-xs text-[#6D7D77] shrink-0">
            ({module.lessons.length} lessons)
          </span>
        </div>

        <div className="flex items-center space-x-1.5 flex-shrink-0">
          <button
            onClick={onMoveModuleUp}
            disabled={isFirst}
            className="p-1.5 text-[#4B5B56] hover:text-[#084036] disabled:opacity-25 rounded-lg hover:bg-[#F3F2E7] transition"
            title="Move Module Up"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onMoveModuleDown}
            disabled={isLast}
            className="p-1.5 text-[#4B5B56] hover:text-[#084036] disabled:opacity-25 rounded-lg hover:bg-[#F3F2E7] transition"
            title="Move Module Down"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onAddLesson(module.id)}
            className="btn-mint space-x-1 text-xs px-3 py-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lesson</span>
          </button>

          <button
            onClick={onDeleteModule}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Delete Module"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lesson List */}
      {expanded && (
        <div className="divide-y divide-[#E6E8E0]">
          {module.lessons.length === 0 ? (
            <div className="py-6 px-4 text-center text-xs text-[#6D7D77]">
              No lessons in this module yet. Click &quot;Add Lesson&quot; to add video lectures, live check-ins, or notes.
            </div>
          ) : (
            module.lessons.map((lesson, idx) => (
              <LessonItemRow
                key={lesson.id}
                lesson={lesson}
                isFirst={idx === 0}
                isLast={idx === module.lessons.length - 1}
                onMoveUp={() => moveLesson(idx, "up")}
                onMoveDown={() => moveLesson(idx, "down")}
                onEdit={() => onEditLesson(lesson)}
                onDelete={() => onDeleteLesson(lesson.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
