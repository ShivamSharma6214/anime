// components/chapter-list.tsx
"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Check, ChevronDown, ChevronUp, Clock, Eye, EyeOff, ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Chapter } from "@/lib/types"

interface ChapterListProps {
  chapters: Chapter[]
  mangaId: number
  currentPage: number
  hasNextPage: boolean
  hasPreviousPage: boolean
  totalPages: number
}

export function ChapterList({ 
  chapters = [], 
  mangaId, 
  currentPage,
  hasNextPage,
  hasPreviousPage,
  totalPages
}: ChapterListProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest")
  const [filter, setFilter] = useState("")
  const [displayCount, setDisplayCount] = useState(20)
  const [isLoading, setIsLoading] = useState(false)

  // Reset loading state when chapters change
  useEffect(() => {
    setIsLoading(false)
  }, [chapters])

  // Validate and clean chapters data
  const validChapters = chapters.filter(chapter => 
    chapter && 
    typeof chapter.number === 'number' && 
    !isNaN(chapter.number)
  );

  const filteredChapters = validChapters
    .filter((chapter) => {
      const searchTerm = filter.toLowerCase();
      const chapterTitle = (chapter.title || '').toLowerCase();
      const chapterNumber = chapter.number.toString();
      
      return chapterTitle.includes(searchTerm) || chapterNumber.includes(searchTerm);
    })
    .sort((a, b) => (sortOrder === "newest" ? b.number - a.number : a.number - b.number))
    .slice(0, displayCount)

  const handlePageChange = (newPage: number) => {
    if (isLoading) return // Prevent multiple clicks while loading
    
    setIsLoading(true)
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', newPage.toString())
    router.push(`/manga/${mangaId}?${params.toString()}`)
  }

  if (!Array.isArray(chapters) || chapters.length === 0) {
    return <p className="text-gray-400 text-center">No chapters available.</p>
  }

  if (filteredChapters.length === 0) {
    return <p className="text-gray-400 text-center">No chapters found matching your search.</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          type="search"
          placeholder="Search chapters..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-zinc-900 border-zinc-800 focus-visible:ring-pink-500 flex-1"
        />

        <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as "newest" | "oldest")}>
          <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-800">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent className="bg-zinc-900 border-zinc-800">
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        {filteredChapters.map((chapter) => (
          <Link
            key={chapter.id ?? chapter.number}
            href={`/manga/${mangaId}/chapter/${chapter.number}`}
            className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              {chapter.isRead ? (
                <Check className="h-5 w-5 text-pink-500" />
              ) : (
                <div className="h-5 w-5 rounded-full border border-zinc-700" />
              )}
              <div>
                <div className="font-medium">{chapter.title || `Chapter ${chapter.number}`}</div>
                <div className="text-xs text-gray-400">
                  {chapter.pages ?? 0} pages • {chapter.releaseDate || 'No date'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {chapter.isRead ? (
                <Eye className="h-4 w-4 text-gray-400" />
              ) : (
                <EyeOff className="h-4 w-4 text-gray-400" />
              )}
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between pt-4">
        <Button
          variant="outline"
          className="border-zinc-700 hover:bg-zinc-800"
          disabled={!hasPreviousPage || isLoading}
          onClick={() => hasPreviousPage && handlePageChange(currentPage - 1)}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous Page
        </Button>

        <span className="text-sm text-gray-400">
          Page {currentPage} of {totalPages}
        </span>

        <Button
          variant="outline"
          className="border-zinc-700 hover:bg-zinc-800"
          disabled={!hasNextPage || isLoading}
          onClick={() => hasNextPage && handlePageChange(currentPage + 1)}
        >
          Next Page
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
        </div>
      )}

      {displayCount < validChapters.length && (
        <Button
          variant="outline"
          className="w-full border-zinc-700 hover:bg-zinc-800"
          onClick={() => setDisplayCount((prev) => prev + 20)}
        >
          Load More Chapters
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      )}

      {displayCount > 20 && (
        <Button
          variant="outline"
          className="w-full border-zinc-700 hover:bg-zinc-800"
          onClick={() => setDisplayCount(20)}
        >
          Show Less
          <ChevronUp className="ml-2 h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
