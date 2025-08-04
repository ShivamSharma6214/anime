"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface MangaSearchProps {
  initialSearch?: string
}

export function MangaSearch({ initialSearch = "" }: MangaSearchProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(initialSearch)
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSearching(true)

    // Get current page from URL or default to 1
    const currentPage = searchParams.get("page") || "1"

    // Create new URL with search term and reset to page 1
    const params = new URLSearchParams()
    if (searchTerm) {
      params.set("search", searchTerm)
    }
    params.set("page", "1") // Always reset to page 1 for new searches

    // Navigate to the new URL
    router.push(`/manga?${params.toString()}`)
    setIsSearching(false)
  }

  return (
    <form onSubmit={handleSearch} className="flex gap-2 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Search manga by title, genre, or tag..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 bg-zinc-900 border-zinc-800"
        />
      </div>
      <Button 
        type="submit" 
        disabled={isSearching}
        className="bg-pink-600 hover:bg-pink-700"
      >
        {isSearching ? "Searching..." : "Search"}
      </Button>
    </form>
  )
} 