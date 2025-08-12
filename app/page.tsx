"use client"

import { useState, useEffect } from "react"
import { Calendar } from "@/components/calendar"
import { TaskFilters } from "@/components/task-filters"
import { TaskModal } from "@/components/task-modal"
import type { Task, TaskCategory } from "@/types/task"

export default function TaskPlannerPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDateRange, setSelectedDateRange] = useState<{
    start: Date
    end: Date
  } | null>(null)

  useEffect(() => {
    const savedTasks = localStorage.getItem("task-planner-tasks")
    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          startDate: new Date(task.startDate),
          endDate: new Date(task.endDate),
        }))
        setTasks(parsedTasks)
        setFilteredTasks(parsedTasks)
      } catch (error) {
        console.error("Error loading tasks from localStorage:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem("task-planner-tasks", JSON.stringify(tasks))
    }
  }, [tasks])

  const handleTaskCreate = (name: string, category: TaskCategory) => {
    if (!selectedDateRange) return

    const newTask: Task = {
      id: Date.now().toString(),
      name,
      category,
      startDate: selectedDateRange.start,
      endDate: selectedDateRange.end,
    }

    const updatedTasks = [...tasks, newTask]
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
    setIsModalOpen(false)
    setSelectedDateRange(null)
  }

  const handleDateRangeSelect = (start: Date, end: Date) => {
    setSelectedDateRange({ start, end })
    setIsModalOpen(true)
  }

  const handleTaskUpdate = (updatedTask: Task) => {
    const updatedTasks = tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
  }

  const handleTaskDelete = (taskId: string) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskId)
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
  }

  const handleClearAllTasks = () => {
    if (window.confirm("Are you sure you want to delete all tasks? This action cannot be undone.")) {
      setTasks([])
      setFilteredTasks([])
      localStorage.removeItem("task-planner-tasks")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Task Planner</h1>
            <p className="text-gray-600">
              Drag across days to create tasks • Drag tasks to move • Drag edges to resize
            </p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <div className="text-sm text-gray-500">
              {tasks.length} task{tasks.length !== 1 ? "s" : ""} total
            </div>
            {tasks.length > 0 && (
              <button
                onClick={handleClearAllTasks}
                className="px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 order-2 lg:order-1">
            <TaskFilters tasks={tasks} onFilteredTasksChange={setFilteredTasks} />
          </div>

          <div className="lg:col-span-3 order-1 lg:order-2">
            <Calendar
              tasks={filteredTasks}
              onDateRangeSelect={handleDateRangeSelect}
              onTaskUpdate={handleTaskUpdate}
              onTaskDelete={handleTaskDelete}
            />
          </div>
        </div>

        <TaskModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedDateRange(null)
          }}
          onSubmit={handleTaskCreate}
          dateRange={selectedDateRange}
        />

        {tasks.length === 0 && (
          <div className="mt-8 text-center">
            <div className="bg-white rounded-lg shadow-sm border p-8 max-w-md mx-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Get Started</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <p>• Drag across calendar days to create a new task</p>
                <p>• Drag tasks to move them to different dates</p>
                <p>• Drag task edges to resize duration</p>
                <p>• Use filters to organize and find tasks</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
