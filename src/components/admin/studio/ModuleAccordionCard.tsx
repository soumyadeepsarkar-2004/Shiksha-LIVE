/**
 * @module src/components/admin/studio/ModuleAccordionCard.tsx
 * @description Single module card in curriculum builder with lesson list and reorder buttons.
 */
"use client";

import { useState } from "react";
import LessonItemRow from "./LessonItemRow";
import { ChevronDown, ChevronUp, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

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
  onDeleteModule,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
  onReorderLessons,
}: ModuleAccordionCardProps) {
  const [expanded, setExpanded] = useState(true);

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
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Module Header Bar */}
      <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-3 truncate pr-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 text-slate-500 hover:text-slate-900 rounded"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Module {module.orderIndex + 1}
          </span>
          <h3 className="font-bold text-sm text-slate-900 truncate">{module.title}</h3>
          <span className="text-xs text-slate-400">({module.lessons.length} lessons)</span>
        </div>

        <div className="flex items-center space-x-1.5 flex-shrink-0">
          <button
            onClick={onMoveModuleUp}
            disabled={isFirst}
            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded"
            title="Move Module Up"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onMoveModuleDown}
            disabled={isLast}
            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded"
            title="Move Module Down"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onAddLesson(module.id)}
            className="inline-flex items-center space-x-1 text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-2.5 py-1.5 rounded-lg transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lesson</span>
          </button>

          <button
            onClick={onDeleteModule}
            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
            title="Delete Module"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lesson List */}
      {expanded && (
        <div className="divide-y divide-slate-100">
          {module.lessons.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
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
