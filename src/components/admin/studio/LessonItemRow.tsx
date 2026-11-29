/**
 * @module src/components/admin/studio/LessonItemRow.tsx
 * @description Single lesson item row with type icon, order controls, edit, and delete.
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
    <div className="px-4 py-2.5 bg-white flex items-center justify-between text-xs hover:bg-slate-50/80 transition">
      <div className="flex items-center space-x-3 min-w-0 pr-3">
        {lesson.type === "VIDEO" ? (
          <Video className="w-4 h-4 text-teal-600 flex-shrink-0" />
        ) : lesson.type === "TEAMS_SESSION" ? (
          <Users className="w-4 h-4 text-indigo-600 flex-shrink-0" />
        ) : (
          <FileText className="w-4 h-4 text-[#0056D2] flex-shrink-0" />
        )}
        <span className="font-semibold text-slate-800 truncate">{lesson.title}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 flex-shrink-0">
          {lesson.type.replace("_", " ")}
        </span>
      </div>

      <div className="flex items-center space-x-1 flex-shrink-0">
        <button
          onClick={onMoveUp}
          disabled={isFirst}
          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded"
          title="Move Up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onMoveDown}
          disabled={isLast}
          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded"
          title="Move Down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onEdit}
          className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded"
          title="Edit Lesson"
        >
          <Edit className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onDelete}
          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
          title="Delete Lesson"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
