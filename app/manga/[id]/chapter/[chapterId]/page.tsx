"use client"

import { useState, useEffect, use } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ChevronLeft, Settings, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MainNav } from "@/components/main-nav"
import { useRouter } from "next/navigation"
import { ChapterApiResponse } from "@/lib/types"
import { updateReadingProgress } from "@/lib/services/manga-interactions"
import { auth } from "@/lib/auth"

interface MangaReaderPageProps {
  params: Promise<{ id: string; chapterId: string }>
}

export default function MangaReaderPage({ params }: MangaReaderPageProps) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [chapter, setChapter] = useState<ChapterApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [readingMode, setReadingMode] = useState<"vertical" | "horizontal">("vertical")
  const [nextChapter, setNextChapter] = useState<string | null>(null)
  const [prevChapter, setPrevChapter] = useState<string | null>(null)

  useEffect(() => {
    async function fetchChapter() {
      try {
        let currentPage = 1
        let foundChapter: ChapterApiResponse | null = null
        let nextChapterNumber: string | null = null
        let prevChapterNumber: string | null = null
        let hasMorePages = true
        let allChapters: ChapterApiResponse[] = []

        console.log('Fetching chapter with params:', resolvedParams)

        // First, find the current chapter and its page
        while (hasMorePages && !foundChapter) {
          const res = await fetch(
            `https://server.animatrixx.in/api/manga/${resolvedParams.id}/chapters/?page=${currentPage}`,
            { cache: "no-store" }
          )

          if (!res.ok) {
            console.error('Failed to fetch chapters:', res.status, res.statusText)
            setError("Failed to load chapter")
            return
          }

          const data = await res.json()
          console.log('Chapter data received:', data)

          if (!data.results || !Array.isArray(data.results)) {
            console.error('Invalid chapter data format:', data)
            setError("Invalid chapter data format")
            return
          }

          const chapters = data.results as ChapterApiResponse[]
          allChapters = [...allChapters, ...chapters]
          
          const currentIndex = chapters.findIndex(
            c => c.chapter_number === resolvedParams.chapterId
          )

          console.log('Looking for chapter:', resolvedParams.chapterId)
          console.log('Found at index:', currentIndex)

          if (currentIndex !== -1) {
            foundChapter = chapters[currentIndex]
            // Set previous chapter if available
            if (currentIndex > 0) {
              prevChapterNumber = chapters[currentIndex - 1].chapter_number
            }
            // Set next chapter if available in current page
            if (currentIndex < chapters.length - 1) {
              nextChapterNumber = chapters[currentIndex + 1].chapter_number
            }
          }

          // If we haven't found the chapter and there's a next page, continue searching
          if (!foundChapter && data.next) {
            currentPage++
          } else {
            hasMorePages = false
          }
        }

        if (!foundChapter) {
          console.error('Chapter not found:', resolvedParams.chapterId)
          setError("Chapter not found")
          return
        }

        console.log('Found chapter:', foundChapter)

        // If we don't have a next chapter in the current page, check the next page
        if (!nextChapterNumber && foundChapter) {
          const nextPageRes = await fetch(
            `https://server.animatrixx.in/api/manga/${resolvedParams.id}/chapters/?page=${currentPage + 1}`,
            { cache: "no-store" }
          )

          if (nextPageRes.ok) {
            const nextPageData = await nextPageRes.json()
            if (nextPageData.results && nextPageData.results.length > 0) {
              nextChapterNumber = nextPageData.results[0].chapter_number
            }
          }
        }

        setChapter(foundChapter)
        setNextChapter(nextChapterNumber)
        setPrevChapter(prevChapterNumber)

        // Update reading progress when chapter is loaded
        if (foundChapter) {
          const chapterNumber = parseInt(foundChapter.chapter_number)
          const totalChapters = allChapters.length
          const authToken = localStorage.getItem('authToken')
          
          console.log('Reading progress update details:', {
            mangaId: resolvedParams.id,
            chapterNumber,
            totalChapters,
            hasAuthToken: !!authToken,
            chapterData: foundChapter
          })

          if (!authToken) {
            console.error('No auth token found in localStorage')
            return
          }

          try {
            const success = await updateReadingProgress(
              parseInt(resolvedParams.id),
              chapterNumber,
              totalChapters
            )
            console.log('Reading progress update result:', success)
            
            // Verify the update by fetching the reading list
            const readingListResponse = await fetch('https://server.animatrixx.in/api/users/manga-interactions', {
              headers: {
                'Authorization': `Bearer ${authToken}`
              }
            })
            const readingListData = await readingListResponse.json()
            console.log('Current reading list:', readingListData)
          } catch (error) {
            console.error('Failed to update reading progress:', error)
          }
        }
      } catch (error) {
        console.error("Error fetching chapter:", error)
        setError("Error loading chapter")
      } finally {
        setLoading(false)
      }
    }

    fetchChapter()
  }, [resolvedParams.id, resolvedParams.chapterId])

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <MainNav />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 w-64 bg-zinc-800 rounded" />
            <div className="h-[600px] w-full bg-zinc-800 rounded" />
            <div className="flex justify-between">
              <div className="h-10 w-32 bg-zinc-800 rounded" />
              <div className="h-10 w-32 bg-zinc-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white">
        <MainNav />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center space-y-6 text-center">
            <div className="relative h-64 w-64">
              <Image
                src="/placeholder.svg?height=256&width=256&text=❌"
                alt="Error"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold">Error Loading Chapter</h1>
            <p className="text-gray-400 max-w-md">{error}</p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="border-zinc-700 hover:bg-zinc-800"
                onClick={() => router.back()}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
              <Link href={`/manga/${resolvedParams.id}`}>
                <Button className="bg-pink-600 hover:bg-pink-700">
                  View All Chapters
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!chapter || (!chapter.data_saver_images?.length && !chapter.images?.length)) {
    return (
      <div className="min-h-screen bg-black text-white">
        <MainNav />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center space-y-6 text-center">
            <div className="relative h-64 w-64">
              <Image
                src="/placeholder.svg?height=256&width=256&text=📚"
                alt="No images"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold">Chapter {resolvedParams.chapterId}</h1>
            <p className="text-gray-400 max-w-md">
              This chapter's images are not available yet. Please check back later.
            </p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="border-zinc-700 hover:bg-zinc-800"
                onClick={() => router.back()}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
              <Link href={`/manga/${resolvedParams.id}`}>
                <Button className="bg-pink-600 hover:bg-pink-700">
                  View All Chapters
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Fixed header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href={`/manga/${resolvedParams.id}`}
              className="flex items-center gap-2 text-gray-400 hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
              <span>Back to Chapters</span>
            </Link>

            <h1 className="text-lg font-medium">
              Chapter {chapter.chapter_number} {chapter.title ? `- ${chapter.title}` : ""}
            </h1>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-full" onClick={() => 
                setReadingMode(prev => prev === "vertical" ? "horizontal" : "vertical")
              }>
                <Settings className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter content */}
      <div className="container mx-auto px-4 pt-20 pb-16">
        <div className={`space-y-4 ${readingMode === "vertical" ? "" : "flex overflow-x-auto snap-x"}`}>
          {(chapter.data_saver_images || chapter.images || []).map((image: string, index: number) => (
            <div
              key={index}
              className={`relative ${
                readingMode === "vertical"
                  ? "w-full"
                  : "flex-none w-full snap-center"
              }`}
            >
              <Image
                src={image}
                alt={`Page ${index + 1}`}
                width={900}
                height={1400}
                className="mx-auto rounded-lg"
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Fixed navigation footer */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-black/80 to-transparent backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href={prevChapter ? `/manga/${resolvedParams.id}/chapter/${prevChapter}` : '#'}>
              <Button
                variant="outline"
                className="border-zinc-700 hover:bg-zinc-800"
                disabled={!prevChapter}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous Chapter
              </Button>
            </Link>

            <Link href={nextChapter ? `/manga/${resolvedParams.id}/chapter/${nextChapter}` : '#'}>
              <Button 
                className="bg-pink-600 hover:bg-pink-700"
                disabled={!nextChapter}
              >
                Next Chapter
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
