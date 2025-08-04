import Link from "next/link"
import Image from "next/image"
import { Bookmark, ChevronLeft, Heart, Share2, Star } from "lucide-react"
import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MainNav } from "@/components/main-nav"
import { ChapterList } from "@/components/chapter-list"
import { Footer } from "@/components/footer"
import { getChapters } from "@/lib/data"
import { MangaInteractions } from "@/components/manga/manga-interactions"
import { ReadingProgress } from "@/components/manga/reading-progress"
import { auth } from "@/lib/auth"

interface MangaDetailPageProps {
  params: {
    id: string
  }
}

interface Manga {
  id: number
  title: string
  cover_image?: string | null
  description?: string | null
  tags?: { title: string }[]
  status?: string | null
  releaseYear?: string | number | null
  rating?: number | null
  chapters?: number | null
  lastUpdated?: string | null
  publisher?: string | null
  alternativeTitles?: { en: string; ko?: string }[] | null
  alt_titles?: { en: string; ko?: string }[] | null
}

async function fetchMangaDetailsSSR(mangaId: string | number): Promise<Manga | null> {
  try {
    const numericId = typeof mangaId === 'string' ? Number.parseInt(mangaId) : mangaId

    if (isNaN(numericId)) {
      console.error("Invalid manga ID:", mangaId)
      return null
    }

    const res = await fetch(`https://server.animatrixx.in/api/manga/${numericId}/`, {
      cache: "no-store",
    })

    if (!res.ok) {
      if (res.status === 404) {
        console.error("Manga not found:", numericId)
        return null
      }
      throw new Error(`Failed to fetch manga details: ${res.status} ${res.statusText}`)
    }

    const data = await res.json()

    if (!data.id || !data.title) {
      console.error("Invalid manga data received:", data)
      return null
    }

    return {
      id: data.id,
      title: data.title,
      cover_image: data.cover_image || "/placeholder.svg",
      description: data.description || "",
      tags: data.tags || [],
      status: data.status || "Unknown",
      releaseYear: data.releaseYear || "Unknown",
      rating: data.rating || 0,
      chapters: data.chapters || 0,
      lastUpdated: data.lastUpdated || "Unknown",
      publisher: data.publisher || "Unknown",
      alternativeTitles: data.alternativeTitles || data.alt_titles || [],
      alt_titles: data.alt_titles || data.alternativeTitles || [],
    }
  } catch (error) {
    console.error("SSR Manga fetch error:", error)
    return null
  }
}

export async function generateMetadata({ params }: MangaDetailPageProps): Promise<Metadata> {
  const mangaId = Number.parseInt(params.id)

  if (isNaN(mangaId)) {
    return {
      title: "Manga Not Found",
      description: "Invalid manga ID",
    }
  }

  return {
    title: `Read Manga ${mangaId} - Animatrixx`,
    description: "Read amazing manga on Animatrixx",
    openGraph: {
      images: [`/placeholder.svg?height=630&width=1200&text=Manga ${mangaId}`],
    },
  }
}

export default async function MangaDetailPage({ params }: MangaDetailPageProps) {
  const manga = await fetchMangaDetailsSSR(params.id)
  const session = await auth()
  const userId = session?.user?.id
  const chapters = await getChapters(parseInt(params.id), 1)

  if (!manga) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-black">
      <MainNav />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/manga"
            className="hidden md:inline-flex items-center text-gray-400 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            Back to Manga List
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Left Column - Cover and Details */}
          <div className="w-full md:w-1/3">
            <div className="relative aspect-[2/3] w-[274px] mx-auto rounded-lg overflow-hidden">
              <Image
                src={manga.cover_image || "/placeholder.svg"}
                alt={manga.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
                priority
              />
            </div>
            <div className="mt-4 space-y-2 max-w-[274px] mx-auto">
              <div>
                <h3 className="text-base font-semibold text-pink-500">Status</h3>
                <p className="text-white text-base">{manga.status}</p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-pink-500">Chapters</h3>
                <p className="text-white text-base">{manga.chapters}</p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-pink-500">Genres</h3>
                <p className="text-white text-base">{manga.tags?.map(tag => tag.title).join(", ") || "No genres listed"}</p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-pink-500">Author</h3>
                <p className="text-white text-base">{manga.publisher}</p>
              </div>
              {manga.chapters && (
                <div className="pt-2">
                  <ReadingProgress
                    mangaId={manga.id}
                    totalChapters={manga.chapters}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Title, Description, and Chapters */}
          <div className="w-full md:w-2/3">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">{manga.title}</h1>
                {manga.alternativeTitles && manga.alternativeTitles.length > 0 && (
                  <p className="text-gray-400">{manga.alternativeTitles[0].en}</p>
                )}
              </div>
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Bookmark className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Heart className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-6">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Star className="h-4 w-4 text-yellow-400" />
                {manga.rating?.toFixed(1) || "N/A"}
              </Badge>
              <Badge variant="secondary">{manga.status}</Badge>
            </div>

            <div className="prose prose-invert max-w-none mb-6">
              <p className="text-gray-400">{manga.description}</p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-pink-500 mb-4">Chapters</h2>
              <ChapterList
                mangaId={manga.id}
                chapters={chapters.chapters}
                currentPage={1}
                hasNextPage={!!chapters.next}
                hasPreviousPage={!!chapters.previous}
                totalPages={Math.ceil(chapters.count / 20)}
              />
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
