"use client"

import { useState, useEffect } from "react"
import { Bookmark, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { bookmarkManga, likeManga, isMangaBookmarked, isMangaLiked } from "@/lib/services/manga-interactions"

interface MangaInteractionsProps {
  mangaId: number
  userId: string
}

export function MangaInteractions({ mangaId, userId }: MangaInteractionsProps) {
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const checkStatus = async () => {
      const [bookmarked, liked] = await Promise.all([
        isMangaBookmarked(mangaId, userId),
        isMangaLiked(mangaId, userId)
      ])
      setIsBookmarked(bookmarked)
      setIsLiked(liked)
    }
    checkStatus()
  }, [mangaId, userId])

  const handleBookmark = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const success = await bookmarkManga(mangaId, userId)
      if (success) {
        setIsBookmarked(!isBookmarked)
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error)
    }
    setIsLoading(false)
  }

  const handleLike = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const success = await likeManga(mangaId, userId)
      if (success) {
        setIsLiked(!isLiked)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
    setIsLoading(false)
  }

  return (
    <div className="flex gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleBookmark}
        disabled={isLoading}
        className={isBookmarked ? "text-pink-500" : "text-gray-400"}
      >
        <Bookmark className="h-5 w-5" fill={isBookmarked ? "currentColor" : "none"} />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleLike}
        disabled={isLoading}
        className={isLiked ? "text-pink-500" : "text-gray-400"}
      >
        <Heart className="h-5 w-5" fill={isLiked ? "currentColor" : "none"} />
      </Button>
    </div>
  )
} 