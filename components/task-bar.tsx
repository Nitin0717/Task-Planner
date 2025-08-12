"use client"

import type React from "react"

import { useState } from "react"
import { useDraggable } from "@dnd-kit/core"
import type { Task, TaskCategory } from "@/types/task"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface TaskBarProps {
  task: Task
  onUpdate: (task: Task) => void
  onDelete: (taskId: string) => void
  onResize?: (taskId: string, edge: "start" | "end", date: Date) => void
  isDragging?: boolean
}

const categoryColors: Record<TaskCategory, string> = {
  "To Do": "bg-red-100 text-red-800 border-red-200",
  "In Progress": "bg-yellow-100 text-yellow-800 border-yellow-200",
  Review: "bg-blue-100 text-blue-800 border-blue-200",
  Completed: "bg-green-100 text-green-800 border-green-200",
}

export function TaskBar({ task, onUpdate, onDelete, onResize, isDragging = false }: TaskBarProps) {
  const [isResizing, setIsResizing] = useState(false)
  const [resizeEdge, setResizeEdge] = useState<"start" | "end" | null>(null)

  // Made task bar draggable with resize detection
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging: isBeingDragged,
  } = useDraggable({
    id: task.id,
    data: {
      type: "task",
      task,
      isResizing,
      resizeEdge,
    },
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  // Added resize handle mouse events
  const handleResizeStart = (edge: "start" | "end", e: React.MouseEvent) => {
    e.stopPropagation()
    setIsResizing(true)
    setResizeEdge(edge)
  }

  const handleResizeEnd = () => {
    setIsResizing(false)
    setResizeEdge(null)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "px-2 py-1 rounded text-xs font-medium border group relative transition-opacity flex items-center",
        categoryColors[task.category],
        (isBeingDragged || isDragging) && "opacity-50",
        isResizing && "cursor-col-resize",
        !isResizing && "cursor-move",
      )}
      title={`${task.name} (${task.category})`}
      {...(!isResizing ? listeners : {})}
      {...(!isResizing ? attributes : {})}
    >
      {/* Added left resize handle */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
        onMouseDown={(e) => handleResizeStart("start", e)}
        onMouseUp={handleResizeEnd}
        title="Drag to adjust start date"
      >
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-0.5 h-3 bg-current opacity-60" />
        </div>
      </div>

      <div className="flex items-center justify-between flex-1 min-w-0">
        <span className="truncate flex-1">{task.name}</span>
        {!isDragging && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
            className="opacity-0 group-hover:opacity-100 ml-1 hover:bg-black/10 rounded p-0.5 transition-opacity"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      
      <div
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
        onMouseDown={(e) => handleResizeStart("end", e)}
        onMouseUp={handleResizeEnd}
        title="Drag to adjust end date"
      >
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-0.5 h-3 bg-current opacity-60" />
        </div>
      </div>
    </div>
  )
}
