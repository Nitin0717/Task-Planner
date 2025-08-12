"use client"

import { useState, useEffect } from "react"
import type { Task, TaskCategory } from "@/types/task"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, Filter } from "lucide-react"

interface TaskFiltersProps {
  tasks: Task[]
  onFilteredTasksChange: (filteredTasks: Task[]) => void
}

const categories: TaskCategory[] = ["To Do", "In Progress", "Review", "Completed"]

export function TaskFilters({ tasks, onFilteredTasksChange }: TaskFiltersProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<TaskCategory[]>(categories)
  const [timeFilter, setTimeFilter] = useState<string>("all")

  useEffect(() => {
    let filtered = tasks

    if (searchTerm) {
      filtered = filtered.filter((task) => task.name.toLowerCase().includes(searchTerm.toLowerCase()))
    }

    filtered = filtered.filter((task) => selectedCategories.includes(task.category))

    if (timeFilter !== "all") {
      const now = new Date()
      const weeks = Number.parseInt(timeFilter)
      const cutoffDate = new Date(now.getTime() + weeks * 7 * 24 * 60 * 60 * 1000)

      filtered = filtered.filter((task) => new Date(task.startDate) <= cutoffDate)
    }

    onFilteredTasksChange(filtered)
  }, [tasks, searchTerm, selectedCategories, timeFilter, onFilteredTasksChange])

  const handleCategoryChange = (category: TaskCategory, checked: boolean) => {
    if (checked) {
      setSelectedCategories([...selectedCategories, category])
    } else {
      setSelectedCategories(selectedCategories.filter((c) => c !== category))
    }
  }

  const getCategoryCount = (category: TaskCategory) => {
    return tasks.filter((task) => task.category === category).length
  }

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Filters
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Tasks</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="search"
              placeholder="Search by task name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="space-y-3">
          <Label>Categories</Label>
          {categories.map((category) => {
            const count = getCategoryCount(category)
            return (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={category}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={(checked) => handleCategoryChange(category, checked as boolean)}
                  />
                  <Label htmlFor={category} className="text-sm">
                    {category}
                  </Label>
                </div>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{count}</span>
              </div>
            )
          })}
        </div>

        {/* Time Filters */}
        <div className="space-y-3">
          <Label>Time Range</Label>
          <div className="space-y-2">
            {[
              { value: "all", label: "All tasks" },
              { value: "1", label: "Within 1 week" },
              { value: "2", label: "Within 2 weeks" },
              { value: "3", label: "Within 3 weeks" },
            ].map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <input
                  type="radio"
                  id={option.value}
                  name="timeFilter"
                  value={option.value}
                  checked={timeFilter === option.value}
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="w-4 h-4 text-blue-600"
                />
                <Label htmlFor={option.value} className="text-sm">
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
