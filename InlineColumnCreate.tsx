"use client";

import { CornerDownLeft, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useTasksStore } from "@/store/tasks";

interface InlineColumnCreateProps {
  onCancel: () => void;
  onCreated?: () => void;
}

export default function InlineColumnCreate({ onCancel, onCreated }: InlineColumnCreateProps) {
  const [columnName, setColumnName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { columns, createColumn, activeProjectId } = useTasksStore();

  useEffect(() => {
    // Auto-focus input on mount
    inputRef.current?.focus();
  }, []);

  const handleSave = async () => {
    const trimmedName = columnName.trim();
    if (!trimmedName || isSaving || !activeProjectId) return;

    setIsSaving(true);

    try {
      // Generate key from name: lowercase, replace spaces/special chars with underscore
      const key = trimmedName
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/[^a-z0-9_]/g, "");

      // Get next position
      const maxPosition = columns.length > 0 ? Math.max(...columns.map(c => c.position)) : -1;

      await createColumn({
        project_id: activeProjectId,
        name: trimmedName,
        key,
        bg_color: "#f4f4f5",
        badge_bg_color: "#e4e4e7",
        badge_text_color: "#18181b",
        position: maxPosition + 1,
        icon: "todo",
        hide_tasks_after_days: null,
      });

      setColumnName("");
      setIsSaving(false);
      onCreated?.();
    } catch (error) {
      console.error("Failed to create column:", error);
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  const isDisabled = !columnName.trim() || isSaving;

  return (
    <div className="min-w-[264px] max-w-[264px] bg-white border-1 border-[#18181B] rounded-lg p-3 animate-in fade-in slide-in-from-right-2 duration-200 h-[75px]">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={columnName}
          onChange={e => setColumnName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Column name..."
          disabled={isSaving}
          className="flex-1 bg-transparent text-sm font-semibold text-zinc-900 placeholder:text-zinc-400 outline-none disabled:opacity-50"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={isDisabled}
          className={cn(
            "flex justify-center items-center gap-1 px-3 py-1 text-white bg-[#18181B] rounded-lg transition-colors shrink-0 min-w-[64px]",
            isDisabled ? "bg-[#E4E4E7] text-[#A1A1AA] cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {isSaving ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <>
              <span className="text-xs font-semibold">Save</span>
              <CornerDownLeft className="w-3 h-3" />
            </>
          )}
        </button>
      </div>
      <div className="mt-2 text-xs text-zinc-400">Press Enter to save, Escape to cancel</div>
    </div>
  );
}
