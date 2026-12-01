/**
 * @module src/components/admin/studio/LessonItemRow.tsx
 * @description Frosted glass lesson item row with type icon, order controls, edit, and delete.
 */
"use client";

import { Video, Users, FileText, ArrowUp, ArrowDown, Edit, Trash2 } from "lucide-react";

interface LessonItemRowProps {
  lesson: {
    id: string;
    title: string;
    type: string;
    orderIndex: number;
    videoDurationSec?: number | null;
  };
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function LessonItemRow({
  lesson,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
}: LessonItemRowProps) {
  return (
    <div className="px-4 py-3 flex items-center justify-between text-xs hover:bg-white/[0.04] transition gap-2">
      <div className="flex items-center space-x-2.5 min-w-0 pr-2">
        {lesson.type === "VIDEO" ? (
          <Video className="w-4 h-4 text-teal-400 flex-shrink-0" />
        ) : lesson.type === "TEAMS_SESSION" ? (
          <Users className="w-4 h-4 text-sky-400 flex-shrink-0" />
        ) : (
          <FileText className="w-4 h-4 text-indigo-300 flex-shrink-0" />
        )}
        <span className="font-semibold text-slate-100 truncate">{lesson.title}</span>
        <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-300 flex-shrink-0">
          {lesson.type.replace("_", " ")}
        </span>
      </div>

      <div className="flex items-center space-x-1 flex-shrink-0">
        <button
          onClick={onMoveUp}
          disabled={isFirst}
          className="p-1.5 text-slate-400 hover:text-white disabled:opacity-20 rounded-lg hover:bg-white/10"
          title="Move Up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onMoveDown}
          disabled={isLast}
          className="p-1.5 text-slate-400 hover:text-white disabled:opacity-20 rounded-lg hover:bg-white/10"
          title="Move Down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onEdit}
          className="p-1.5 text-sky-400 hover:text-sky-300 hover:bg-sky-500/15 rounded-lg"
          title="Edit Lesson"
        >
          <Edit className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onDelete}
          className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/15 rounded-lg"
          title="Delete Lesson"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
