"use client"

import { useState, useRef, useCallback } from "react"
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  differenceInDays,
  addDays,
  addMonths,
  subMonths,
} from "date-fns"
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core"
import type { Task } from "@/types/task"
import { TaskBar } from "./task-bar"
import { CalendarDay } from "./calendar-day"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CalendarProps {
  tasks: Task[]
  onDateRangeSelect: (start: Date, end: Date) => void
  onTaskUpdate: (task: Task) => void
  onTaskDelete: (taskId: string) => void
}

export function Calendar({ tasks, onDateRangeSelect, onTaskUpdate, onTaskDelete }: CalendarProps) {
  // Added month navigation state
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState<Date | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null)
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [dragData, setDragData] = useState<any>(null)
  const calendarRef = useRef<HTMLDivElement>(null)

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 8,
    },
  })
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 200,
      tolerance: 6,
    },
  })
  const sensors = useSensors(mouseSensor, touchSensor)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  // Added month navigation functions
  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const handleDragStart = (event: DragStartEvent) => {
    const taskId = event.active.id as string
    const task = tasks.find((t) => t.id === taskId)
    const data = event.active.data.current

    if (task) {
      setActiveTask(task)
      setDragData(data)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)
    const currentDragData = dragData
    setDragData(null)

    if (!over) return

    const taskId = active.id as string
    const targetDateStr = over.id as string
    const task = tasks.find((t) => t.id === taskId)

    if (!task) return

    try {
      const targetDate = new Date(targetDateStr)

      if (currentDragData?.isResizing && currentDragData?.resizeEdge) {
        let updatedTask: Task

        if (currentDragData.resizeEdge === "start") {
          updatedTask = {
            ...task,
            startDate: targetDate,
          }
          if (targetDate > new Date(task.endDate)) {
            updatedTask.endDate = targetDate
          }
        } else {
          updatedTask = {
            ...task,
            endDate: targetDate,
          }
          if (targetDate < new Date(task.startDate)) {
            updatedTask.startDate = targetDate
          }
        }

        onTaskUpdate(updatedTask)
      } else {
        const taskDuration = differenceInDays(new Date(task.endDate), new Date(task.startDate))
        const newEndDate = addDays(targetDate, taskDuration)

        const updatedTask: Task = {
          ...task,
          startDate: targetDate,
          endDate: newEndDate,
        }

        onTaskUpdate(updatedTask)
      }
    } catch (error) {
      console.error("Error updating task dates:", error)
    }
  }

  const handleMouseDown = useCallback(
    (date: Date) => {
      if (activeTask) return
      setIsSelecting(true)
      setSelectionStart(date)
      setSelectionEnd(date)
    },
    [activeTask],
  )

  const handleMouseEnter = useCallback(
    (date: Date) => {
      if (isSelecting && selectionStart && !activeTask) {
        setSelectionEnd(date)
      }
    },
    [isSelecting, selectionStart, activeTask],
  )

  const handleMouseUp = useCallback(() => {
    if (isSelecting && selectionStart && selectionEnd && !activeTask) {
      const start = selectionStart <= selectionEnd ? selectionStart : selectionEnd
      const end = selectionStart <= selectionEnd ? selectionEnd : selectionStart
      onDateRangeSelect(start, end)
    }
    setIsSelecting(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }, [isSelecting, selectionStart, selectionEnd, onDateRangeSelect, activeTask])

  const isDateInSelection = (date: Date) => {
    if (!selectionStart || !selectionEnd) return false
    const start = selectionStart <= selectionEnd ? selectionStart : selectionEnd
    const end = selectionStart <= selectionEnd ? selectionEnd : selectionStart
    return date >= start && date <= end
  }

  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) => {
      const taskStart = new Date(task.startDate)
      const taskEnd = new Date(task.endDate)
      return date >= taskStart && date <= taskEnd
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      {/* Enhanced header with navigation */}
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">{format(currentDate, "MMMM yyyy")}</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToPreviousMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={goToNextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div
          ref={calendarRef}
          className="p-4"
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            if (isSelecting) {
              setIsSelecting(false)
              setSelectionStart(null)
              setSelectionEnd(null)
            }
          }}
        >
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date) => {
              const dayTasks = getTasksForDate(date)
              const isSelected = isDateInSelection(date)
              const isToday = isSameDay(date, new Date())

              return (
                <CalendarDay
                  key={date.toISOString()}
                  date={date}
                  tasks={dayTasks}
                  isSelected={isSelected}
                  isToday={isToday}
                  isCurrentMonth={isSameMonth(date, currentDate)}
                  onMouseDown={handleMouseDown}
                  onMouseEnter={handleMouseEnter}
                  onTaskUpdate={onTaskUpdate}
                  onTaskDelete={onTaskDelete}
                />
              )
            })}
          </div>
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="opacity-80 transform rotate-2 scale-105">
              <TaskBar task={activeTask} onUpdate={() => {}} onDelete={() => {}} isDragging />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
