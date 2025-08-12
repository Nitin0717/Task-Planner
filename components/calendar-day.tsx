"use client"

import { format } from "date-fns"
import { useDroppable } from "@dnd-kit/core"
import type { Task } from "@/types/task"
import { TaskBar } from "./task-bar"
import { cn } from "@/lib/utils"

interface CalendarDayProps {
  date: Date
  tasks: Task[]
  isSelected: boolean
  isToday: boolean
  isCurrentMonth: boolean
  onMouseDown: (date: Date) => void
  onMouseEnter: (date: Date) => void
  onTaskUpdate: (task: Task) => void
  onTaskDelete: (taskId: string) => void
}

export function CalendarDay({
  date,
  tasks,
  isSelected,
  isToday,
  isCurrentMonth,
  onMouseDown,
  onMouseEnter,
  onTaskUpdate,
  onTaskDelete,
}: CalendarDayProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: date.toISOString(),
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-[120px] p-2 border border-gray-200 cursor-pointer select-none relative transition-colors",
        "hover:bg-gray-50",
        isSelected && "bg-blue-100 border-blue-300",
        !isCurrentMonth && "text-gray-400 bg-gray-50",
        isToday && "ring-2 ring-blue-500",
        isOver && "bg-green-100 border-green-300",
      )}
      onMouseDown={() => onMouseDown(date)}
      onMouseEnter={() => onMouseEnter(date)}
    >
      <div className="text-sm font-medium mb-1">{format(date, "d")}</div>

      <div className="space-y-1">
        {tasks.map((task) => (
          <TaskBar key={task.id} task={task} onUpdate={onTaskUpdate} onDelete={onTaskDelete} />
        ))}
      </div>
    </div>
  )
}
