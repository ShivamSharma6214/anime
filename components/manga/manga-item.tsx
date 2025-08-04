"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"

interface MangaItemProps {
  manga: {
    id: string
    attributes: {
      title: {
        en?: string
        ja?: string
      }
      status: string
      year: number | null
      contentRating: string
      coverArt?: {
        fileName: string
      }
    }
  }
}

export function MangaItem({ manga }: MangaItemProps) {
  const title = manga.attributes.title.en || manga.attributes.title.ja || "Untitled"
  const coverUrl = manga.attributes.coverArt
    ? `https://uploads.mangadex.org/covers/${manga.id}/${manga.attributes.coverArt.fileName}`
    : "/placeholder-cover.jpg"

  return (
    <Link href={`/manga/${manga.id}`}>
      <Card className="group overflow-hidden bg-zinc-900 border-zinc-800 hover:border-pink-500 transition-colors">
        <div className="relative aspect-[2/3]">
          <Image
            src={coverUrl}
            alt={title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
          />
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-2">{title}</h3>
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
            <span>{manga.attributes.status}</span>
            {manga.attributes.year && <span>• {manga.attributes.year}</span>}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
} 