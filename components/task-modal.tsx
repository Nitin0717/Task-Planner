"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { format } from "date-fns"
import type { TaskCategory } from "@/types/task"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Tag } from "lucide-react"

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (name: string, category: TaskCategory) => void
  dateRange: { start: Date; end: Date } | null
}

const categories: TaskCategory[] = ["To Do", "In Progress", "Review", "Completed"]

const categoryDescriptions: Record<TaskCategory, string> = {
  "To Do": "Tasks that need to be started",
  "In Progress": "Tasks currently being worked on",
  Review: "Tasks awaiting review or feedback",
  Completed: "Finished tasks",
}

export function TaskModal({ isOpen, onClose, onSubmit, dateRange }: TaskModalProps) {
  const [taskName, setTaskName] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory>("To Do")

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        const input = document.getElementById("taskName")
        if (input) {
          input.focus()
        }
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (taskName.trim()) {
      onSubmit(taskName.trim(), selectedCategory)
      setTaskName("")
      setSelectedCategory("To Do")
    }
  }

  const handleClose = () => {
    setTaskName("")
    setSelectedCategory("To Do")
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      handleClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Create New Task
          </DialogTitle>
        </DialogHeader>

        {dateRange && (
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-md">
            <Calendar className="w-4 h-4" />
            <span>
              {format(dateRange.start, "MMM d")} - {format(dateRange.end, "MMM d, yyyy")}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="taskName">Task Name</Label>
            <Input
              id="taskName"
              placeholder="Enter task name..."
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Category
            </Label>
            <Select value={selectedCategory} onValueChange={(value: TaskCategory) => setSelectedCategory(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    <div>
                      <div className="font-medium">{category}</div>
                      <div className="text-xs text-gray-500">{categoryDescriptions[category]}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!taskName.trim()}>
              Create Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
