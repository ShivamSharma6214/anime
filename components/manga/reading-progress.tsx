"use client"

import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import { updateReadingProgress, getReadingProgress } from "@/lib/services/manga-interactions"

interface ReadingProgressProps {
  mangaId: number
  totalChapters: number
}

export function ReadingProgress({ mangaId, totalChapters }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchProgress = async () => {
      const currentProgress = await getReadingProgress(mangaId)
      if (currentProgress !== null) {
        setProgress(currentProgress.progress)
      }
    }
    fetchProgress()
  }, [mangaId])

  const handleChapterRead = async (chapterNumber: number) => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const success = await updateReadingProgress(mangaId, chapterNumber, totalChapters)
      if (success) {
        setProgress(chapterNumber)
      }
    } catch (error) {
      console.error('Error updating reading progress:', error)
    }
    setIsLoading(false)
  }

  const progressPercentage = (progress / totalChapters) * 100

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-gray-500">
        <span>Reading Progress</span>
        <span>{progress} / {totalChapters} chapters</span>
      </div>
      <Progress value={progressPercentage} className="h-2" />
      <div className="flex justify-end">
        <button
          onClick={() => handleChapterRead(progress + 1)}
          disabled={isLoading || progress >= totalChapters}
          className="text-sm text-pink-500 hover:text-pink-600 disabled:text-gray-400"
        >
          Mark Next Chapter as Read
        </button>
      </div>
    </div>
  )
} 